import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, DepartmentLookup, CourseLookup, Student } from '../../services/api.service';
import { NgForm } from '@angular/forms';
import Swal from 'sweetalert2';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true
});

@Component({
  selector: 'app-student-form',
  templateUrl: './student-form.component.html',
  styleUrls: ['./student-form.component.css']
})
export class StudentFormComponent implements OnInit {
  readonly maxDob = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  isEditMode = false;
  requiresActivation = false;
  loading = false;
  saving = false;
  departments: DepartmentLookup[] = [];
  courses: CourseLookup[] = [];
  errorMessage: string | null = null;
  student: Student = {
    studentId: 0,
    firstName: '',
    lastName: '',
    gender: undefined,
    dob: undefined,
    mobileNo: undefined,
    email: '',
    departmentId: null,
    department: undefined,
    courseId: null,
    course: undefined,
    city: undefined,
    address: undefined,
    isActive: true,
    createdAt: new Date(),
    modifiedAt: undefined
  };

  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    let studentId: number | null = null;
    if (idParam !== null) {
      studentId = Number(idParam);
      if (!Number.isInteger(studentId) || studentId <= 0) {
        this.errorMessage = 'Invalid student ID.';
        return;
      }
      this.isEditMode = true;
    }

    this.loading = true;
    this.apiService.getDepartments().subscribe({
      next: (departments) => {
        this.departments = departments;
        if (studentId === null) {
          this.loading = false;
          return;
        }

        this.apiService.getStudent(studentId).subscribe({
          next: (student) => {
            this.requiresActivation = !student.isActive;
            this.student = {
              ...student,
              dob: student.dob?.slice(0, 10)
            };
            if (student.departmentId === null) {
              this.loading = false;
              return;
            }

            this.apiService.getCoursesByDepartment(student.departmentId).subscribe({
              next: (courses) => {
                this.courses = courses;
                this.loading = false;
              },
              error: (err: unknown) => {
                console.error('Error loading courses:', err);
                this.errorMessage = 'Unable to load courses for this department.';
                this.loading = false;
              }
            });
          },
          error: (err: unknown) => {
            console.error('Error loading student:', err);
            this.errorMessage = 'Unable to load this student.';
            this.loading = false;
          }
        });
      },
      error: (err: unknown) => {
        console.error('Error loading departments:', err);
        this.errorMessage = 'Unable to load departments.';
        this.loading = false;
      }
    });
  }

  onDepartmentChange(departmentId: number | null): void {
    this.student.courseId = null;
    this.courses = [];
    if (departmentId === null) {
      return;
    }

    this.apiService.getCoursesByDepartment(departmentId).subscribe({
      next: (courses) => {
        this.courses = courses;
      },
      error: (err: unknown) => {
        console.error('Error loading courses:', err);
        this.errorMessage = 'Unable to load courses for this department.';
      }
    });
  }

  onSubmit(form: NgForm): void {
    if (!form.valid || this.saving || (this.requiresActivation && !this.student.isActive)) {
      return;
    }

    this.saving = true;
    const saveRequest = this.isEditMode
      ? this.apiService.updateStudent(this.student)
      : this.apiService.addStudent(this.student);

    saveRequest.subscribe({
      next: (response) => {
        void Toast.fire({
          icon: 'success',
          title: response.message
        });
        this.router.navigate(['/students']);
      },
      error: (err: unknown) => {
        console.error('Error saving student:', err);
        this.saving = false;
        void Swal.fire({
          icon: 'error',
          title: 'Unable to save student',
          text: 'Please try again.'
        });
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/students']);
  }
}