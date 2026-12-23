import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';
import {
  ApiService,
  ManagedCourse,
  ManagedDepartment
} from '../services/api.service';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true
});

@Component({
  selector: 'app-catalog-management',
  templateUrl: './catalog-management.component.html',
  styleUrls: ['./catalog-management.component.css']
})
export class CatalogManagementComponent implements OnInit {
  departments: ManagedDepartment[] = [];
  courses: ManagedCourse[] = [];
  loading = true;
  errorMessage: string | null = null;
  departmentName = '';
  editingDepartmentId: number | null = null;
  departmentSaving = false;
  courseName = '';
  courseDepartmentId: number | null = null;
  editingCourseId: number | null = null;
  courseSaving = false;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadCatalog();
  }

  get activeDepartments(): ManagedDepartment[] {
    return this.departments.filter((department) => department.isActive);
  }

  loadCatalog(): void {
    this.loading = true;
    this.errorMessage = null;
    forkJoin({
      departments: this.apiService.getManagedDepartments(),
      courses: this.apiService.getManagedCourses()
    }).subscribe({
      next: ({ departments, courses }) => {
        this.departments = departments;
        this.courses = courses;
        this.loading = false;
      },
      error: (error: unknown) => {
        console.error('Error loading catalog:', error);
        this.errorMessage = 'Unable to load departments and courses.';
        this.loading = false;
      }
    });
  }

  saveDepartment(): void {
    const name = this.departmentName.trim();
    if (!name || this.departmentSaving) {
      return;
    }

    this.departmentSaving = true;
    const request = this.editingDepartmentId === null
      ? this.apiService.createDepartment(name)
      : this.apiService.updateDepartment(this.editingDepartmentId, name);

    request.subscribe({
      next: (response) => {
        this.departmentSaving = false;
        this.cancelDepartmentEdit();
        void Toast.fire({ icon: 'success', title: response.message });
        this.loadCatalog();
      },
      error: (error: unknown) => {
        console.error('Error saving department:', error);
        this.departmentSaving = false;
        this.errorMessage = 'Unable to save department. Check that its name is unique.';
      }
    });
  }

  editDepartment(department: ManagedDepartment): void {
    this.editingDepartmentId = department.departmentId;
    this.departmentName = department.name;
  }

  cancelDepartmentEdit(): void {
    this.editingDepartmentId = null;
    this.departmentName = '';
  }

  deleteDepartment(department: ManagedDepartment): void {
    void Swal.fire({
      title: 'Deactivate this department?',
      text: 'It will no longer be available for new students or courses.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Deactivate',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.apiService.deleteDepartment(department.departmentId).subscribe({
        next: (response) => {
          void Toast.fire({ icon: 'success', title: response.message });
          this.loadCatalog();
        },
        error: (error: unknown) => {
          console.error('Error deactivating department:', error);
          this.errorMessage = 'Unable to deactivate this department.';
        }
      });
    });
  }

  saveCourse(): void {
    const name = this.courseName.trim();
    if (!name || this.courseDepartmentId === null || this.courseSaving) {
      return;
    }

    this.courseSaving = true;
    const request = this.editingCourseId === null
      ? this.apiService.createCourse(this.courseDepartmentId, name)
      : this.apiService.updateCourse(this.editingCourseId, this.courseDepartmentId, name);

    request.subscribe({
      next: (response) => {
        this.courseSaving = false;
        this.cancelCourseEdit();
        void Toast.fire({ icon: 'success', title: response.message });
        this.loadCatalog();
      },
      error: (error: unknown) => {
        console.error('Error saving course:', error);
        this.courseSaving = false;
        this.errorMessage = 'Unable to save course. Check the department and course name.';
      }
    });
  }

  editCourse(course: ManagedCourse): void {
    this.editingCourseId = course.courseId;
    this.courseDepartmentId = course.departmentId;
    this.courseName = course.name;
  }

  cancelCourseEdit(): void {
    this.editingCourseId = null;
    this.courseDepartmentId = null;
    this.courseName = '';
  }

  deleteCourse(course: ManagedCourse): void {
    void Swal.fire({
      title: 'Deactivate this course?',
      text: 'Inactive courses cannot be selected for new students.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Deactivate',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.apiService.deleteCourse(course.courseId).subscribe({
        next: (response) => {
          void Toast.fire({ icon: 'success', title: response.message });
          this.loadCatalog();
        },
        error: (error: unknown) => {
          console.error('Error deactivating course:', error);
          this.errorMessage = 'Unable to deactivate this course.';
        }
      });
    });
  }
}
