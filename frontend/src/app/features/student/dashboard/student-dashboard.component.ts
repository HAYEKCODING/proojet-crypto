import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Enrollment } from '../../../core/models';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-wrapper">
      <!-- Header -->
      <div class="dash-header">
        <div class="container">
          <div class="dash-welcome">
            <div class="welcome-avatar">{{ initials() }}</div>
            <div class="welcome-text">
              <span class="welcome-label">Espace étudiant</span>
              <h1>Bonjour, <em>{{ auth.currentUser()?.firstName }}</em> 👋</h1>
              <p>Continuez votre apprentissage là où vous en étiez.</p>
            </div>
          </div>

          <!-- Stats -->
          <div class="dash-stats">
            <div class="stat-card">
              <div class="stat-icon">📚</div>
              <div class="stat-info">
                <strong>{{ enrollments().length }}</strong>
                <span>Formation{{ enrollments().length > 1 ? 's' : '' }}</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">✅</div>
              <div class="stat-info">
                <strong>{{ totalCompleted() }}</strong>
                <span>Leçons terminées</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">📈</div>
              <div class="stat-info">
                <strong>{{ avgProgress() }}%</strong>
                <span>Progression moy.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Body -->
      <div class="container dash-body">

        <!-- Continue Learning -->
        @if (inProgressEnrollments().length > 0) {
          <section class="dash-section">
            <div class="section-title">
              <span class="section-dot"></span>
              Continuer l'apprentissage
            </div>
            <div class="continue-grid">
              @for (e of inProgressEnrollments(); track e.id) {
                <a [routerLink]="['/student/mes-formations']" class="continue-card">
                  <div class="continue-thumb">
                    @if (e.courseThumbnailUrl) {
                      <img [src]="e.courseThumbnailUrl" [alt]="e.courseTitle" />
                    } @else {
                      <div class="thumb-ph">◈</div>
                    }
                  </div>
                  <div class="continue-info">
                    <h3>{{ e.courseTitle }}</h3>
                    <div class="progress-row">
                      <div class="progress-bar">
                        <div class="progress-fill" [style.width.%]="e.progressPercent"></div>
                      </div>
                      <span class="progress-pct">{{ e.progressPercent }}%</span>
                    </div>
                    <span class="progress-detail">
                      {{ e.completedLessons }} / {{ e.totalLessons }} leçons
                    </span>
                  </div>
                  <span class="continue-arrow">→</span>
                </a>
              }
            </div>
          </section>
        }

        <!-- All Enrollments -->
        <section class="dash-section">
          <div class="section-header-row">
            <div class="section-title">
              <span class="section-dot"></span>
              Mes formations
            </div>
            <a routerLink="/formations" class="btn btn-ghost btn-sm">+ Explorer</a>
          </div>

          @if (loading()) {
            <div class="loading-center" style="min-height: 200px;">
              <div class="spinner"></div>
            </div>
          } @else if (enrollments().length === 0) {
            <div class="empty-enroll">
              <span class="empty-icon">◈</span>
              <h3>Aucune formation achetée</h3>
              <p>Explorez notre catalogue et commencez à apprendre.</p>
              <a routerLink="/formations" class="btn btn-primary" style="margin-top: 20px;">
                <span>Voir les formations</span>
              </a>
            </div>
          } @else {
            <div class="enroll-list">
              @for (e of enrollments(); track e.id) {
                <div class="enroll-item">
                  <div class="enroll-thumb">
                    @if (e.courseThumbnailUrl) {
                      <img [src]="e.courseThumbnailUrl" [alt]="e.courseTitle" />
                    } @else {
                      <div class="thumb-ph-sm">◈</div>
                    }
                  </div>
                  <div class="enroll-info">
                    <h4>{{ e.courseTitle }}</h4>
                    <div class="progress-bar" style="margin: 8px 0 4px;">
                      <div class="progress-fill" [style.width.%]="e.progressPercent"></div>
                    </div>
                    <span class="enroll-meta">{{ e.completedLessons }}/{{ e.totalLessons }} leçons · {{ e.progressPercent }}%</span>
                  </div>
                  <div class="enroll-actions">
                    <span class="badge" [class]="e.progressPercent === 100 ? 'badge-success' : 'badge-gold'">
                      {{ e.progressPercent === 100 ? 'Terminé' : 'En cours' }}
                    </span>
                    <a [routerLink]="['/student/mes-formations']" class="btn btn-outline btn-sm">
                      Accéder
                    </a>
                  </div>
                </div>
              }
            </div>
          }
        </section>

        <!-- Quick Nav -->
        <section class="dash-section">
          <div class="section-title">
            <span class="section-dot"></span>
            Navigation rapide
          </div>
          <div class="quick-nav">
            <a routerLink="/student/mes-formations" class="quick-card">
              <span class="quick-icon">📚</span>
              <span>Mes formations</span>
            </a>
            <a routerLink="/student/profil" class="quick-card">
              <span class="quick-icon">👤</span>
              <span>Mon profil</span>
            </a>
            <a routerLink="/formations" class="quick-card">
              <span class="quick-icon">🔍</span>
              <span>Explorer</span>
            </a>
            <a routerLink="/contact" class="quick-card">
              <span class="quick-icon">💬</span>
              <span>Contact</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-wrapper { padding-top: 72px; min-height: 100vh; }

    .dash-header {
      background: var(--obsidian-2);
      border-bottom: 1px solid var(--border);
      padding: 40px 0;
    }

    .dash-welcome {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 32px;

      @media (max-width: 640px) { flex-direction: column; align-items: flex-start; }
    }

    .welcome-avatar {
      width: 64px; height: 64px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--gold-dim), var(--gold));
      color: var(--obsidian);
      font-family: var(--font-display);
      font-size: 1.5rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 0 0 3px rgba(201,168,76,0.15);
    }

    .welcome-text {
      .welcome-label {
        font-family: var(--font-mono);
        font-size: 0.7rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--gold);
        display: block;
        margin-bottom: 4px;
      }
      h1 {
        font-size: 1.8rem;
        margin-bottom: 4px;
        em { font-style: normal; color: var(--gold); }
      }
      p { font-size: 0.875rem; }
    }

    .dash-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      @media (max-width: 640px) { grid-template-columns: 1fr; }
    }

    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 14px;

      .stat-icon { font-size: 1.5rem; }
      .stat-info {
        strong { display: block; font-family: var(--font-display); font-size: 1.6rem; color: var(--gold); line-height: 1; }
        span   { font-size: 0.78rem; color: var(--text-muted); }
      }
    }

    .dash-body { padding-top: 40px; padding-bottom: 80px; display: flex; flex-direction: column; gap: 48px; }

    .dash-section {}

    .section-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--font-display);
      font-size: 1.3rem;
      color: var(--text-primary);
      margin-bottom: 20px;

      .section-dot {
        width: 8px; height: 8px;
        border-radius: 50%;
        background: var(--gold);
        box-shadow: 0 0 8px rgba(201,168,76,0.5);
      }
    }

    .section-header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
      .section-title { margin-bottom: 0; }
    }

    /* Continue learning cards */
    .continue-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 16px;
    }

    .continue-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 16px;
      text-decoration: none;
      transition: all var(--transition);

      &:hover {
        border-color: var(--border-strong);
        box-shadow: var(--shadow-gold);
        transform: translateY(-1px);
        .continue-arrow { transform: translateX(4px); }
      }

      .continue-thumb {
        width: 80px; height: 54px;
        border-radius: var(--radius-sm);
        overflow: hidden;
        background: var(--obsidian-3);
        flex-shrink: 0;
        img { width: 100%; height: 100%; object-fit: cover; }
        .thumb-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--gold-dim); opacity: 0.4; }
      }

      .continue-info {
        flex: 1;
        min-width: 0;
        h3 { font-size: 0.9rem; color: var(--text-primary); margin-bottom: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      }

      .progress-row { display: flex; align-items: center; gap: 8px; }
      .progress-pct { font-size: 0.75rem; color: var(--gold); font-family: var(--font-mono); white-space: nowrap; }
      .progress-detail { font-size: 0.72rem; color: var(--text-muted); }
      .continue-arrow { color: var(--gold-dim); font-size: 1rem; flex-shrink: 0; transition: transform var(--transition); }
    }

    /* Enrollment list */
    .enroll-list { display: flex; flex-direction: column; gap: 2px; }

    .enroll-item {
      display: flex;
      align-items: center;
      gap: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 16px 20px;
      transition: border-color var(--transition);

      &:hover { border-color: var(--border-strong); }

      .enroll-thumb {
        width: 64px; height: 44px;
        border-radius: var(--radius-sm);
        overflow: hidden;
        background: var(--obsidian-3);
        flex-shrink: 0;
        img { width: 100%; height: 100%; object-fit: cover; }
        .thumb-ph-sm { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--gold-dim); opacity: 0.4; font-size: 0.9rem; }
      }

      .enroll-info {
        flex: 1;
        min-width: 0;
        h4 { font-size: 0.9rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .enroll-meta { font-size: 0.75rem; color: var(--text-muted); }
      }

      .enroll-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }

      @media (max-width: 640px) {
        flex-wrap: wrap;
        .enroll-actions { width: 100%; justify-content: flex-end; }
      }
    }

    /* Empty state */
    .empty-enroll {
      text-align: center;
      padding: 60px 24px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);

      .empty-icon { font-size: 2.5rem; color: var(--gold-dim); opacity: 0.3; display: block; margin-bottom: 16px; }
      h3 { margin-bottom: 8px; }
      p  { color: var(--text-muted); font-size: 0.875rem; }
    }

    /* Quick nav */
    .quick-nav {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      @media (max-width: 640px) { grid-template-columns: repeat(2, 1fr); }
    }

    .quick-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 24px 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      text-decoration: none;
      color: var(--text-secondary);
      font-size: 0.85rem;
      transition: all var(--transition);
      text-align: center;

      .quick-icon { font-size: 1.5rem; }

      &:hover {
        border-color: var(--border-strong);
        color: var(--text-primary);
        background: var(--obsidian-3);
      }
    }
  `]
})
export class StudentDashboardComponent implements OnInit {
  enrollments = signal<Enrollment[]>([]);
  loading = signal(true);

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit() {
    this.api.getMyEnrollments().subscribe({
      next: data => { this.enrollments.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  initials(): string {
    const u = this.auth.currentUser();
    return u ? `${u.firstName[0]}${u.lastName[0]}`.toUpperCase() : '';
  }

  inProgressEnrollments(): Enrollment[] {
    return this.enrollments().filter(e => e.progressPercent > 0 && e.progressPercent < 100);
  }

  totalCompleted(): number {
    return this.enrollments().reduce((sum, e) => sum + e.completedLessons, 0);
  }

  avgProgress(): number {
    const all = this.enrollments();
    if (!all.length) return 0;
    return Math.round(all.reduce((s, e) => s + e.progressPercent, 0) / all.length);
  }
}
