import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Course, Enrollment, CourseProgress,
  LessonProgress, VideoAccess, PageResponse, User
} from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly API = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ── Courses (public) ─────────────────────────────────────────────
  getCourses(page = 0, size = 12): Observable<PageResponse<Course>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<Course>>(`${this.API}/courses`, { params });
  }

  getFeaturedCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.API}/courses/featured`);
  }

  getCourse(id: string): Observable<Course> {
    return this.http.get<Course>(`${this.API}/courses/${id}`);
  }

  // ── Video access (signed URL) ─────────────────────────────────────
  getLessonVideo(lessonId: string): Observable<VideoAccess> {
    return this.http.get<VideoAccess>(`${this.API}/courses/lessons/${lessonId}/video`);
  }

  // ── Enrollments ───────────────────────────────────────────────────
  enroll(courseId: string): Observable<Enrollment> {
    return this.http.post<Enrollment>(`${this.API}/enrollments`, { courseId });
  }

  getMyEnrollments(): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.API}/enrollments/me`);
  }

  // ── Progress ──────────────────────────────────────────────────────
  updateProgress(lessonId: string, data: { watchSeconds: number; lastPosition: number; isCompleted?: boolean }): Observable<LessonProgress> {
    return this.http.put<LessonProgress>(`${this.API}/progress/lessons/${lessonId}`, data);
  }

  getCourseProgress(courseId: string): Observable<CourseProgress> {
    return this.http.get<CourseProgress>(`${this.API}/progress/courses/${courseId}`);
  }

  // ── Admin ─────────────────────────────────────────────────────────
  adminCreateCourse(data: any): Observable<Course> {
    return this.http.post<Course>(`${this.API}/admin/courses`, data);
  }

  adminUpdateCourse(id: string, data: any): Observable<Course> {
    return this.http.put<Course>(`${this.API}/admin/courses/${id}`, data);
  }

  adminDeleteCourse(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/admin/courses/${id}`);
  }

  adminTogglePublish(id: string, publish: boolean): Observable<Course> {
    return this.http.patch<Course>(`${this.API}/admin/courses/${id}/publish`, null, {
      params: new HttpParams().set('publish', publish)
    });
  }

  adminAddModule(courseId: string, data: any): Observable<any> {
    return this.http.post(`${this.API}/admin/courses/${courseId}/modules`, data);
  }

  adminAddLesson(moduleId: string, data: any): Observable<any> {
    return this.http.post(`${this.API}/admin/modules/${moduleId}/lessons`, data);
  }

  adminDeleteLesson(lessonId: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/admin/lessons/${lessonId}`);
  }

  adminGetUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API}/admin/users`);
  }

  adminGetStats(): Observable<any> {
    return this.http.get<any>(`${this.API}/admin/stats`);
  }

  adminToggleUser(userId: string, active: boolean): Observable<void> {
    return this.http.patch<void>(`${this.API}/admin/users/${userId}/activate`, null, {
      params: new HttpParams().set('active', active)
    });
  }

  // ── Upload ────────────────────────────────────────────────────────
  uploadVideo(lessonId: string, file: File): Observable<any> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post(`${this.API}/upload/video/${lessonId}`, form);
  }

  uploadDocument(file: File, lessonId?: string, courseId?: string): Observable<any> {
    const form = new FormData();
    form.append('file', file);
    let params = new HttpParams();
    if (lessonId) params = params.set('lessonId', lessonId);
    if (courseId) params = params.set('courseId', courseId);
    return this.http.post(`${this.API}/upload/document`, form, { params });
  }

  uploadImage(courseId: string, file: File): Observable<any> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post(`${this.API}/upload/image/${courseId}`, form);
  }
}
