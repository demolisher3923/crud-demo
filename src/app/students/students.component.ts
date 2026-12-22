import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService, Student } from '../services/api.service';
import Swal from 'sweetalert2';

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
  loading = true;
  error: string | null = null;
  showAllStudents = false;
  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.loadStudents();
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

  addStudent(): void {
    this.router.navigate(['/students/new']);
  }

  editStudent(student: Student): void {
    this.router.navigate(['/students', student.studentId, 'edit']);
  }

  deleteStudent(id: number): void {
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
        next: () => {
          void Toast.fire({ icon: 'success', title: 'Student deleted successfully' });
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
}