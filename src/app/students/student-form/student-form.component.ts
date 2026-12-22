import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, Student } from '../../services/api.service';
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
  errorMessage: string | null = null;
  student: Student = {
    studentId: 0,
    firstName: '',
    lastName: '',
    gender: undefined,
    dob: undefined,
    mobileNo: undefined,
    email: '',
    department: undefined,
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
    if (idParam === null) {
      return;
    }

    const studentId = Number(idParam);
    if (!Number.isInteger(studentId) || studentId <= 0) {
      this.errorMessage = 'Invalid student ID.';
      return;
    }

    this.isEditMode = true;
    this.loading = true;
    this.apiService.getStudent(studentId).subscribe({
      next: (student) => {
        this.requiresActivation = !student.isActive;
        this.student = {
          ...student,
          dob: student.dob?.slice(0, 10)
        };
        this.loading = false;
      },
      error: (err: unknown) => {
        console.error('Error loading student:', err);
        this.errorMessage = 'Unable to load this student.';
        this.loading = false;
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
      next: () => {
        void Toast.fire({
          icon: 'success',
          title: this.isEditMode ? 'Student updated successfully' : 'Student created successfully'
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