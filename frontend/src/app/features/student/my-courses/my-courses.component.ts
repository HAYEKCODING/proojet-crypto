import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { Enrollment } from '../../../core/models';

@Component({
  selector: 'app-my-courses',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-wrapper">
      <div class="page-header">
        <div class="container">
          <div class="label">Espace étudiant</div>
          <h1>Mes formations</h1>
          <p>{{ enrollments().length }} formation{{ enrollments().length > 1 ? 's' : '' }} achetée{{ enrollments().length > 1 ? 's' : '' }}</p>
        </div>
      </div>

      <div class="container page-body">
        @if (loading()) {
          <div class="loading-center"><div class="spinner"></div></div>
        } @else if (enrollments().length === 0) {
          <div class="empty-state">
            <span class="empty-icon">◈</span>
            <h3>Aucune formation achetée</h3>
            <p>Explorez notre catalogue et commencez à apprendre dès aujourd'hui.</p>
            <a routerLink="/formations" class="btn btn-primary" style="margin-top: 20px;">
              <span>Explorer les formations</span>
            </a>
          </div>
        } @else {
          <div class="courses-list">
            @for (e of enrollments(); track e.id) {
              <div class="course-row">
                <div class="course-thumb">
                  @if (e.courseThumbnailUrl) {
                    <img [src]="e.courseThumbnailUrl" [alt]="e.courseTitle" />
                  } @else {
                    <div class="thumb-ph">◈</div>
                  }
                </div>
                <div class="course-info">
                  <h3>{{ e.courseTitle }}</h3>
                  <div class="progress-wrap">
                    <div class="progress-bar">
                      <div class="progress-fill" [style.width.%]="e.progressPercent"></div>
                    </div>
                    <span class="progress-text">{{ e.progressPercent }}%</span>
                  </div>
                  <div class="course-meta">
                    <span>{{ e.completedLessons }} / {{ e.totalLessons }} leçons complétées</span>
                    <span class="dot">·</span>
                    <span>Inscrit le {{ e.enrolledAt | date:'dd/MM/yyyy' }}</span>
                  </div>
                </div>
                <div class="course-status">
                  @if (e.progressPercent === 100) {
                    <span class="badge badge-success">✓ Terminé</span>
                  } @else if (e.progressPercent > 0) {
                    <span class="badge badge-gold">En cours</span>
                  } @else {
                    <span class="badge" style="background: var(--obsidian-4); color: var(--text-muted);">Pas commencé</span>
                  }
                </div>
                <div class="course-action">
                  <a [routerLink]="['/formations', e.courseId]" class="btn btn-outline btn-sm">
                    Voir la formation
                  </a>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-wrapper { padding-top: 72px; }

    .page-header {
      background: var(--obsidian-2);
      border-bottom: 1px solid var(--border);
      padding: 48px 0 32px;

      .label {
        font-family: var(--font-mono);
        font-size: 0.7rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--gold);
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        &::before { content: ''; width: 20px; height: 1px; background: var(--gold); }
      }

      h1 { font-size: 2.2rem; margin-bottom: 6px; }
      p  { color: var(--text-muted); font-size: 0.9rem; }
    }

    .page-body { padding-top: 40px; padding-bottom: 80px; }

    .courses-list { display: flex; flex-direction: column; gap: 12px; }

    .course-row {
      display: grid;
      grid-template-columns: 140px 1fr auto auto;
      gap: 20px;
      align-items: center;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 16px 20px;
      transition: border-color var(--transition);

      &:hover { border-color: var(--border-strong); }

      @media (max-width: 768px) {
        grid-template-columns: 80px 1fr;
        .course-status, .course-action { grid-column: 2; }
      }
    }

    .course-thumb {
      aspect-ratio: 16/9;
      border-radius: var(--radius-sm);
      overflow: hidden;
      background: var(--obsidian-3);

      img { width: 100%; height: 100%; object-fit: cover; }
      .thumb-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--gold-dim); opacity: 0.3; font-size: 1.2rem; }
    }

    .course-info {
      min-width: 0;

      h3 {
        font-size: 1rem;
        color: var(--text-primary);
        margin-bottom: 10px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .progress-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 6px;

      .progress-bar { flex: 1; }
      .progress-text { font-family: var(--font-mono); font-size: 0.75rem; color: var(--gold); white-space: nowrap; }
    }

    .course-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.78rem;
      color: var(--text-muted);
      .dot { color: var(--border-strong); }
    }

    .empty-state {
      text-align: center;
      padding: 80px 24px;
      .empty-icon { font-size: 2.5rem; color: var(--gold-dim); opacity: 0.3; display: block; margin-bottom: 16px; }
      h3 { margin-bottom: 8px; }
      p  { color: var(--text-muted); }
    }
  `]
})
export class MyCoursesComponent implements OnInit {
  enrollments = signal<Enrollment[]>([]);
  loading = signal(true);

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getMyEnrollments().subscribe({
      next: data => { this.enrollments.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
