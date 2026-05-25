import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-wrapper">
      <!-- Sidebar -->
      <aside class="admin-sidebar">
        <div class="sidebar-brand">
          <span class="brand-icon">◈</span>
          <span class="brand-text">Admin</span>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}" class="nav-item">
            <span class="nav-icon">📊</span> Dashboard
          </a>
          <a routerLink="/admin/formations/creer" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">➕</span> Créer une formation
          </a>
          <a routerLink="/admin/utilisateurs" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">👥</span> Utilisateurs
          </a>
          <div class="nav-divider"></div>
          <a routerLink="/student" class="nav-item muted">
            <span class="nav-icon">🎓</span> Espace étudiant
          </a>
          <a routerLink="/" class="nav-item muted">
            <span class="nav-icon">🌐</span> Voir le site
          </a>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="admin-main">
        <!-- Top bar -->
        <div class="admin-topbar">
          <h1>Dashboard</h1>
          <a routerLink="/admin/formations/creer" class="btn btn-primary btn-sm">
            <span>+ Nouvelle formation</span>
          </a>
        </div>

        <!-- Stats -->
        <div class="admin-stats">
          @for (stat of stats(); track stat.label) {
            <div class="admin-stat-card">
              <div class="stat-top">
                <span class="stat-label">{{ stat.label }}</span>
                <span class="stat-icon-lg">{{ stat.icon }}</span>
              </div>
              <strong class="stat-value">{{ stat.value }}</strong>
              @if (stat.sub) {
                <span class="stat-sub">{{ stat.sub }}</span>
              }
            </div>
          }
        </div>

        <!-- Courses table -->
        <div class="admin-section">
          <div class="section-head">
            <h2>Formations</h2>
            <a routerLink="/admin/formations/creer" class="btn btn-outline btn-sm">Créer</a>
          </div>

          @if (coursesLoading()) {
            <div class="loading-center" style="min-height: 160px;"><div class="spinner"></div></div>
          } @else if (courses().length === 0) {
            <div class="admin-empty">
              <p>Aucune formation créée.</p>
              <a routerLink="/admin/formations/creer" class="btn btn-primary btn-sm" style="margin-top: 12px;">
                <span>Créer la première</span>
              </a>
            </div>
          } @else {
            <div class="admin-table">
              <div class="table-head">
                <span>Formation</span>
                <span>Niveau</span>
                <span>Prix</span>
                <span>Étudiants</span>
                <span>Statut</span>
                <span>Actions</span>
              </div>
              @for (c of courses(); track c.id) {
                <div class="table-row">
                  <div class="col-course">
                    @if (c.thumbnailUrl) {
                      <img [src]="c.thumbnailUrl" [alt]="c.title" class="row-thumb" />
                    } @else {
                      <div class="row-thumb thumb-ph">◈</div>
                    }
                    <div>
                      <strong>{{ c.title }}</strong>
                      <span class="row-meta">{{ c.totalLessons }} leçons</span>
                    </div>
                  </div>
                  <span class="col-level badge"
                    [class]="c.level === 'BEGINNER' ? 'badge-success' : c.level === 'INTERMEDIATE' ? 'badge-info' : 'badge-gold'">
                    {{ levelLabel(c.level) }}
                  </span>
                  <span class="col-price text-gold font-mono">
                    {{ c.price === 0 ? 'Gratuit' : (c.price | currency:c.currency:'symbol':'1.0-0') }}
                  </span>
                  <span class="col-students">{{ c.enrollmentCount }}</span>
                  <span>
                    <span class="badge" [class]="c.isPublished ? 'badge-success' : 'badge-gold'">
                      {{ c.isPublished ? 'Publié' : 'Brouillon' }}
                    </span>
                  </span>
                  <div class="col-actions">
                    <a [routerLink]="['/admin/formations', c.id, 'modifier']" class="btn btn-ghost btn-sm">Modifier</a>
                    <button class="btn btn-ghost btn-sm"
                      (click)="togglePublish(c)">
                      {{ c.isPublished ? 'Dépublier' : 'Publier' }}
                    </button>
                    <button class="btn btn-danger btn-sm" (click)="deleteCourse(c.id)">Supprimer</button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </main>
    </div>
  `,
  styles: [`
    .admin-wrapper {
      display: flex;
      min-height: 100vh;
      padding-top: 72px;
    }

    /* Sidebar */
    .admin-sidebar {
      width: 220px;
      flex-shrink: 0;
      background: var(--obsidian-2);
      border-right: 1px solid var(--border);
      position: fixed;
      top: 72px;
      left: 0;
      bottom: 0;
      display: flex;
      flex-direction: column;
      padding: 16px 0;
      overflow-y: auto;

      @media (max-width: 768px) { display: none; }
    }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 16px 20px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 8px;

      .brand-icon { color: var(--gold); font-size: 1.2rem; }
      .brand-text { font-family: var(--font-mono); font-size: 0.8rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gold); }
    }

    .sidebar-nav { display: flex; flex-direction: column; gap: 2px; padding: 0 8px; }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      color: var(--text-secondary);
      text-decoration: none;
      transition: all var(--transition);

      &:hover { background: var(--obsidian-3); color: var(--text-primary); }

      &.active {
        background: rgba(201,168,76,0.1);
        color: var(--gold);
        border: 1px solid rgba(201,168,76,0.15);
      }

      &.muted { color: var(--text-muted); }
      .nav-icon { font-size: 0.9rem; }
    }

    .nav-divider { height: 1px; background: var(--border); margin: 8px 0; }

    /* Main */
    .admin-main {
      flex: 1;
      margin-left: 220px;
      padding: 32px;
      min-height: 100%;

      @media (max-width: 768px) { margin-left: 0; padding: 16px; }
    }

    .admin-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 32px;
      h1 { font-size: 1.6rem; }
    }

    /* Stats */
    .admin-stats {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 40px;

      @media (max-width: 1024px) { grid-template-columns: repeat(2, 1fr); }
      @media (max-width: 640px)  { grid-template-columns: 1fr 1fr; }
    }

    .admin-stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 2px;
        background: linear-gradient(90deg, var(--gold), transparent);
      }
    }

    .stat-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .stat-label {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .stat-icon-lg { font-size: 1.3rem; opacity: 0.6; }

    .stat-value {
      display: block;
      font-family: var(--font-display);
      font-size: 2rem;
      color: var(--gold);
      line-height: 1;
      margin-bottom: 4px;
    }

    .stat-sub { font-size: 0.75rem; color: var(--text-muted); }

    /* Section */
    .admin-section {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
    }

    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 24px;
      border-bottom: 1px solid var(--border);
      h2 { font-size: 1.1rem; }
    }

    .admin-empty {
      padding: 48px 24px;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.9rem;
    }

    /* Table */
    .admin-table { display: flex; flex-direction: column; }

    .table-head, .table-row {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1.5fr;
      gap: 12px;
      align-items: center;
      padding: 12px 24px;

      @media (max-width: 1200px) { grid-template-columns: 2fr 1fr 1fr 1fr; }
    }

    .table-head {
      background: var(--obsidian-3);
      font-family: var(--font-mono);
      font-size: 0.65rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .table-row {
      border-bottom: 1px solid rgba(255,255,255,0.03);
      transition: background var(--transition);
      &:last-child { border-bottom: none; }
      &:hover { background: var(--obsidian-3); }
    }

    .col-course {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;

      strong { display: block; font-size: 0.875rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    }

    .row-thumb {
      width: 48px; height: 32px;
      border-radius: 4px;
      object-fit: cover;
      flex-shrink: 0;
    }

    .thumb-ph {
      background: var(--obsidian-4);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--gold-dim);
      font-size: 0.8rem;
      opacity: 0.4;
    }

    .row-meta { font-size: 0.72rem; color: var(--text-muted); }

    .col-price { font-size: 0.9rem; }
    .col-students { font-size: 0.875rem; color: var(--text-secondary); }

    .col-actions {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      @media (max-width: 1200px) { display: none; }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  courses = signal<any[]>([]);
  coursesLoading = signal(true);
  stats = signal<any[]>([]);

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getCourses(0, 50).subscribe({
      next: data => {
        this.courses.set(data.content);
        this.coursesLoading.set(false);
        this.buildStats(data);
      },
      error: () => this.coursesLoading.set(false)
    });

    this.api.adminGetStats().subscribe({
      next: s => this.buildStatsFromAdmin(s),
      error: () => {}
    });
  }

  private buildStats(data: any) {
    const all = data.content;
    this.stats.set([
      { label: 'Formations', value: data.totalElements, icon: '📚', sub: `${all.filter((c: any) => c.isPublished).length} publiées` },
      { label: 'Étudiants', value: '—', icon: '👥', sub: 'Via admin stats' },
      { label: 'Inscriptions', value: '—', icon: '🎓', sub: '' },
      { label: 'Revenus', value: '—', icon: '💰', sub: '' }
    ]);
  }

  private buildStatsFromAdmin(s: any) {
    this.stats.set([
      { label: 'Formations', value: s.totalCourses ?? '—', icon: '📚' },
      { label: 'Étudiants', value: s.totalUsers ?? '—', icon: '👥' },
      { label: 'Inscriptions', value: s.totalEnrollments ?? '—', icon: '🎓' },
      { label: 'Revenus', value: s.totalRevenue ? `${s.totalRevenue}€` : '—', icon: '💰' }
    ]);
  }

  levelLabel(level: string): string {
    return { BEGINNER: 'Débutant', INTERMEDIATE: 'Intermédiaire', ADVANCED: 'Avancé' }[level] ?? level;
  }

  togglePublish(course: any) {
    this.api.adminTogglePublish(course.id, !course.isPublished).subscribe({
      next: updated => {
        this.courses.update(list => list.map(c => c.id === updated.id ? updated : c));
      }
    });
  }

  deleteCourse(id: string) {
    if (!confirm('Supprimer cette formation ? Cette action est irréversible.')) return;
    this.api.adminDeleteCourse(id).subscribe({
      next: () => this.courses.update(list => list.filter(c => c.id !== id))
    });
  }
}
