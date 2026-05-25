// src/app/core/models/index.ts

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  roles: string[];
  isVerified: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  thumbnailUrl?: string;
  previewVideoUrl?: string;
  price: number;
  currency: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  language: string;
  durationHours?: number;
  isPublished: boolean;
  isFeatured: boolean;
  instructor: Instructor;
  totalLessons: number;
  enrollmentCount: number;
  modules?: Module[];
  isEnrolled?: boolean;
  createdAt: string;
}

export interface Instructor {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  bio?: string;
}

export interface Module {
  id: string;
  title: string;
  description?: string;
  position: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  durationSeconds?: number;
  position: number;
  isFreePreview: boolean;
  isCompleted?: boolean;
  lastPosition?: number;
  documents?: Document[];
}

export interface Document {
  id: string;
  name: string;
  mimeType: string;
  fileSize: number;
}

export interface Enrollment {
  id: string;
  courseId: string;
  courseTitle: string;
  courseThumbnailUrl?: string;
  status: string;
  enrolledAt: string;
  expiresAt?: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
}

export interface CourseProgress {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
  lessonProgress: LessonProgress[];
}

export interface LessonProgress {
  lessonId: string;
  isCompleted: boolean;
  lastPosition: number;
  watchSeconds: number;
}

export interface VideoAccess {
  signedUrl: string;
  expiresAt: number;
  durationSeconds: number;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  timestamp: string;
  path: string;
}
