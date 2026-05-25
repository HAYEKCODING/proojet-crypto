import { Routes } from '@angular/router';
import { authGuard, adminGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // ── Public ───────────────────────────────────────────────────────
  {
    path: '',
    loadComponent: () => import('./features/public/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'formations',
    loadComponent: () => import('./features/public/course-list/course-list.component').then(m => m.CourseListComponent)
  },
  {
    path: 'formations/:id',
    loadComponent: () => import('./features/public/course-detail/course-detail.component').then(m => m.CourseDetailComponent)
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/public/contact/contact.component').then(m => m.ContactComponent)
  },

  // ── Auth ─────────────────────────────────────────────────────────
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },

  // ── Student ───────────────────────────────────────────────────────
  {
    path: 'student',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/student/dashboard/student-dashboard.component').then(m => m.StudentDashboardComponent)
      },
      {
        path: 'mes-formations',
        loadComponent: () => import('./features/student/my-courses/my-courses.component').then(m => m.MyCoursesComponent)
      },
      {
        path: 'lecon/:lessonId',
        loadComponent: () => import('./features/student/lesson-view/lesson-view.component').then(m => m.LessonViewComponent)
      },
      {
        path: 'profil',
        loadComponent: () => import('./features/student/profile/profile.component').then(m => m.ProfileComponent)
      }
    ]
  },

  // ── Admin ─────────────────────────────────────────────────────────
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/admin/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
      },
      {
        path: 'formations/creer',
        loadComponent: () => import('./features/admin/course-form/course-form.component').then(m => m.CourseFormComponent)
      },
      {
        path: 'formations/:id/modifier',
        loadComponent: () => import('./features/admin/course-form/course-form.component').then(m => m.CourseFormComponent)
      },
      {
        path: 'utilisateurs',
        loadComponent: () => import('./features/admin/user-list/user-list.component').then(m => m.UserListComponent)
      },
      {
        path: 'upload/:lessonId',
        loadComponent: () => import('./features/admin/upload-manager/upload-manager.component').then(m => m.UploadManagerComponent)
      }
    ]
  },

  // ── Fallback ──────────────────────────────────────────────────────
  { path: '**', redirectTo: '' }
];
