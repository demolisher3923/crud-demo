import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';

export interface Student {
  studentId: number;
  firstName: string;
  lastName: string;
  gender?: string;
  dob?: string;
  mobileNo?: string;
  email?: string;
  department?: string;
  course?: string;
  city?: string;
  address?: string;
  isActive: boolean;
  createdAt: Date;
  modifiedAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.apiUrl}/api/Students`);
  }

  getActiveStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.apiUrl}/api/Students/active`);
  }

  getStudent(id: number): Observable<Student> {
    return this.http.get<Student>(`${this.apiUrl}/api/Students/${id}`);
  }

  addStudent(student: Student): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/Students`, student);
  }

  updateStudent(student: Student): Observable<any> {
    return this.http.put(`${this.apiUrl}/api/Students/${student.studentId}`, student);
  }

  deleteStudent(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/api/Students/${id}`);
  }
}