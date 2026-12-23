import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService, Student } from '../services/api.service';
import Swal from 'sweetalert2';

type SortColumn =
  | 'studentId'
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'department'
  | 'course'
  | 'city'
  | 'gender'
  | 'isActive';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true
});

@Component({
  selector: 'app-students',
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.css']
})
export class StudentsComponent implements OnInit {
  students: Student[] = [];
  filteredStudents: Student[] = [];
  loading = true;
  error: string | null = null;
  showAllStudents = false;
  searchTerm = '';
  sortColumn: SortColumn = 'studentId';
  sortDirection: 'asc' | 'desc' = 'desc';
  currentPage = 1;
  pageSize = 10;

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  private updateFilteredStudents(): void {
    const searchTerm = this.searchTerm.trim().toLocaleLowerCase();

    this.filteredStudents = this.students
      .filter((student) => {
        if (!searchTerm) {
          return true;
        }

        const searchableValues = [
          student.studentId,
          student.firstName,
          student.lastName,
          student.email,
          student.department,
          student.course,
          student.city,
          student.gender,
          student.mobileNo,
          student.address,
          student.isActive ? 'active' : 'inactive'
        ];

        return searchableValues.some((value) =>
          String(value ?? '').toLocaleLowerCase().includes(searchTerm)
        );
      })
      .sort((left, right) => {
        const leftValue = this.getSortValue(left, this.sortColumn);
        const rightValue = this.getSortValue(right, this.sortColumn);
        const comparison = typeof leftValue === 'number' && typeof rightValue === 'number'
          ? leftValue - rightValue
          : String(leftValue).localeCompare(String(rightValue), undefined, {
            numeric: true,
            sensitivity: 'base'
          });

        return this.sortDirection === 'asc' ? comparison : -comparison;
      });

    this.currentPage = Math.min(this.currentPage, this.totalPages);
  }

  get pageStudents(): Student[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredStudents.slice(startIndex, startIndex + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredStudents.length / this.pageSize));
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get firstItemNumber(): number {
    return this.filteredStudents.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredStudents.length);
  }

  loadStudents(): void {
    this.loading = true;
    this.error = null;
    const request = this.showAllStudents
      ? this.apiService.getStudents()
      : this.apiService.getActiveStudents();

    request.subscribe({
      next: (data) => {
        this.students = data;
        this.currentPage = 1;
        this.updateFilteredStudents();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to fetch students';
        this.loading = false;
        console.error(err);
      }
    });
  }

  toggleShowAllStudents(): void {
    this.showAllStudents = !this.showAllStudents;
    this.loadStudents();
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.updateFilteredStudents();
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
  }

  sortBy(column: SortColumn): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.currentPage = 1;
    this.updateFilteredStudents();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  ariaSort(column: SortColumn): 'ascending' | 'descending' | 'none' {
    if (this.sortColumn !== column) {
      return 'none';
    }

    return this.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  addStudent(): void {
    this.router.navigate(['/students/new']);
  }

  editStudent(student: Student): void {
    this.router.navigate(['/students', student.studentId, 'edit']);
  }

  deleteStudent(id: number): void {
    const student = this.students.find((item) => item.studentId === id);
    if (student && !student.isActive) {
      void Swal.fire({
        icon: 'info',
        title: 'Student already inactive',
        text: 'This student is already inactive and cannot be deleted again.'
      });
      return;
    }

    void Swal.fire({
      title: 'Delete this student?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.apiService.deleteStudent(id).subscribe({
        next: (response) => {
          void Toast.fire({ icon: 'success', title: response.message });
          this.loadStudents();
        },
        error: (err) => {
          console.error('Error deleting student:', err);
          void Swal.fire({
            icon: 'error',
            title: 'Unable to delete student',
            text: 'Please try again.'
          });
        }
      });
    });
  }

  private getSortValue(student: Student, column: SortColumn): string | number {
    if (column === 'studentId') {
      return student.studentId;
    }

    if (column === 'isActive') {
      return student.isActive ? 'active' : 'inactive';
    }

    return String(student[column] ?? '');
  }
}