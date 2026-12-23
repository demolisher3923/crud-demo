import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment.development';

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T | null;
}

export interface Student {
  studentId: number;
  firstName: string;
  lastName: string;
  gender?: string;
  dob?: string;
  mobileNo?: string;
  email?: string;
  departmentId: number | null;
  department?: string;
  courseId: number | null;
  course?: string;
  city?: string;
  address?: string;
  isActive: boolean;
  createdAt: Date;
  modifiedAt?: Date;
}

export interface DepartmentLookup {
  departmentId: number;
  name: string;
}

export interface CourseLookup {
  courseId: number;
  departmentId: number;
  name: string;
}

export interface ManagedDepartment {
  departmentId: number;
  name: string;
  isActive: boolean;
  createdAt: string;
  modifiedAt: string | null;
}

export interface ManagedCourse {
  courseId: number;
  departmentId: number;
  departmentName: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  modifiedAt: string | null;
}

type StudentRequest = Omit<
  Student,
  'studentId' | 'createdAt' | 'modifiedAt' | 'department' | 'course'
>;

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getStudents(): Observable<Student[]> {
    return this.http.get<ApiResponse<Student[]>>(`${this.apiUrl}/api/Students`)
      .pipe(map((response) => this.requireData(response)));
  }

  getActiveStudents(): Observable<Student[]> {
    return this.http.get<ApiResponse<Student[]>>(`${this.apiUrl}/api/Students/active`)
      .pipe(map((response) => this.requireData(response)));
  }

  getStudent(id: number): Observable<Student> {
    return this.http.get<ApiResponse<Student>>(`${this.apiUrl}/api/Students/${id}`)
      .pipe(map((response) => this.requireData(response)));
  }

  getDepartments(): Observable<DepartmentLookup[]> {
    return this.http.get<ApiResponse<DepartmentLookup[]>>(`${this.apiUrl}/api/Students/departments`)
      .pipe(map((response) => this.requireData(response)));
  }

  getCoursesByDepartment(departmentId: number): Observable<CourseLookup[]> {
    return this.http.get<ApiResponse<CourseLookup[]>>(
      `${this.apiUrl}/api/Students/departments/${departmentId}/courses`
    ).pipe(map((response) => this.requireData(response)));
  }

  getManagedDepartments(): Observable<ManagedDepartment[]> {
    return this.http.get<ApiResponse<ManagedDepartment[]>>(`${this.apiUrl}/api/catalog/departments`)
      .pipe(map((response) => this.requireData(response)));
  }

  getManagedDepartment(id: number): Observable<ManagedDepartment> {
    return this.http.get<ApiResponse<ManagedDepartment>>(`${this.apiUrl}/api/catalog/departments/${id}`)
      .pipe(map((response) => this.requireData(response)));
  }

  createDepartment(name: string): Observable<ApiResponse<ManagedDepartment>> {
    return this.http.post<ApiResponse<ManagedDepartment>>(
      `${this.apiUrl}/api/catalog/departments`,
      { name }
    );
  }

  updateDepartment(id: number, name: string): Observable<ApiResponse<ManagedDepartment>> {
    return this.http.put<ApiResponse<ManagedDepartment>>(
      `${this.apiUrl}/api/catalog/departments/${id}`,
      { name }
    );
  }

  deleteDepartment(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/api/catalog/departments/${id}`);
  }

  getManagedCourses(): Observable<ManagedCourse[]> {
    return this.http.get<ApiResponse<ManagedCourse[]>>(`${this.apiUrl}/api/catalog/courses`)
      .pipe(map((response) => this.requireData(response)));
  }

  getManagedCourse(id: number): Observable<ManagedCourse> {
    return this.http.get<ApiResponse<ManagedCourse>>(`${this.apiUrl}/api/catalog/courses/${id}`)
      .pipe(map((response) => this.requireData(response)));
  }

  createCourse(departmentId: number, name: string): Observable<ApiResponse<ManagedCourse>> {
    return this.http.post<ApiResponse<ManagedCourse>>(
      `${this.apiUrl}/api/catalog/courses`,
      { departmentId, name }
    );
  }

  updateCourse(id: number, departmentId: number, name: string): Observable<ApiResponse<ManagedCourse>> {
    return this.http.put<ApiResponse<ManagedCourse>>(
      `${this.apiUrl}/api/catalog/courses/${id}`,
      { departmentId, name }
    );
  }

  deleteCourse(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/api/catalog/courses/${id}`);
  }

  addStudent(student: Student): Observable<ApiResponse<Student>> {
    const request: StudentRequest = this.toRequest(student);
    return this.http.post<ApiResponse<Student>>(`${this.apiUrl}/api/Students`, request);
  }

  updateStudent(student: Student): Observable<ApiResponse<Student>> {
    const request: StudentRequest = this.toRequest(student);
    return this.http.put<ApiResponse<Student>>(`${this.apiUrl}/api/Students/${student.studentId}`, request);
  }

  deleteStudent(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/api/Students/${id}`);
  }

  private toRequest(student: Student): StudentRequest {
    const { studentId, createdAt, modifiedAt, department, course, ...request } = student;
    return request;
  }

  private requireData<T>(response: ApiResponse<T>): T {
    if (response.data === null) {
      throw new Error('The API response did not include the requested data.');
    }

    return response.data;
  }
}