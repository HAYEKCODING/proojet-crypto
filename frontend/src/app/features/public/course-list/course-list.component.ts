import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { CourseCardComponent } from '../../../shared/components/course-card/course-card.component';
import { Course, PageResponse } from '../../../core/models';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CourseCardComponent],
  template: `
    <div class="page-wrapper">
      <!-- Header -->
      <div class="page-header">
        <div class="container">
          <div class="header-content">
            <div class="label">Catalogue</div>
            <h1>Toutes les formations</h1>
            <p>{{ pageData()?.totalElements || 0 }} formation{{ (pageData()?.totalElements ?? 0) > 1 ? 's' : '' }} disponible{{ (pageData()?.totalElements ?? 0) > 1 ? 's' : '' }}</p>
          </div>

          <!-- Filtres -->
          <div class="filters">
            <select [(ngModel)]="selectedLevel" (change)="resetAndLoad()" class="form-control filter-select">
              <option value="">Tous les niveaux</option>
              <option value="BEGINNER">Débutant</option>
              <option value="INTERMEDIATE">Intermédiaire</option>
              <option value="ADVANCED">Avancé</option>
            </select>
          </div>
        </div>
      </div>

      <div class="container page-body">
        @if (loading()) {
          <div class="loading-center">
            <div class="spinner"></div>
          </div>
        } @else if (courses().length === 0) {
          <div class="empty-state">
            <span class="empty-icon">◈</span>
            <h3>Aucune formation disponible</h3>
            <p>Revenez bientôt, de nouvelles formations sont en cours de préparation.</p>
          </div>
        } @else {
          <div class="courses-grid">
            @for (course of courses(); track course.id) {
              <app-course-card [course]="course" />
            }
          </div>

          <!-- Pagination -->
          @if ((pageData()?.totalPages ?? 0) > 1) {
            <div class="pagination">
              <button class="btn btn-ghost btn-sm" [disabled]="currentPage() === 0" (click)="changePage(currentPage() - 1)">
                ← Précédent
              </button>
              <div class="page-nums">
                @for (p of getPages(); track p) {
                  <button
                    class="page-btn"
                    [class.active]="p === currentPage()"
                    (click)="changePage(p)">
                    {{ p + 1 }}
                  </button>
                }
              </div>
              <button class="btn btn-ghost btn-sm" [disabled]="pageData()?.last" (click)="changePage(currentPage() + 1)">
                Suivant →
              </button>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .page-wrapper { padding-top: 72px; }

    .page-header {
      background: var(--obsidian-2);
      border-bottom: 1px solid var(--border);
      padding: 56px 0 32px;

      .header-content {
        margin-bottom: 24px;
        .label {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--gold);
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          &::before { content: ''; width: 20px; height: 1px; background: var(--gold); }
        }
        h1 { font-size: 2.5rem; margin-bottom: 6px; }
        p  { color: var(--text-muted); font-size: 0.9rem; }
      }
    }

    .filters { display: flex; gap: 12px; flex-wrap: wrap; }
    .filter-select { width: auto; min-width: 180px; }

    .page-body { padding-top: 48px; padding-bottom: 80px; }

    .courses-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;

      @media (max-width: 1024px) { grid-template-columns: repeat(2, 1fr); }
      @media (max-width: 640px)  { grid-template-columns: 1fr; }
    }

    .empty-state {
      text-align: center;
      padding: 80px 24px;

      .empty-icon { font-size: 3rem; color: var(--gold-dim); opacity: 0.4; display: block; margin-bottom: 16px; }
      h3 { margin-bottom: 8px; }
      p  { color: var(--text-muted); }
    }

    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-top: 56px;
    }

    .page-nums { display: flex; gap: 4px; }

    .page-btn {
      width: 36px; height: 36px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--obsidian-3);
      color: var(--text-secondary);
      font-size: 0.85rem;
      cursor: pointer;
      transition: all var(--transition);

      &:hover { border-color: var(--gold-dim); color: var(--text-primary); }
      &.active {
        background: var(--gold);
        border-color: var(--gold);
        color: var(--obsidian);
        font-weight: 600;
      }
    }
  `]
})
export class CourseListComponent implements OnInit {
  courses = signal<Course[]>([]);
  pageData = signal<PageResponse<Course> | null>(null);
  loading = signal(true);
  currentPage = signal(0);
  selectedLevel = '';

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadCourses(); }

  loadCourses() {
    this.loading.set(true);
    this.api.getCourses(this.currentPage(), 12).subscribe({
      next: data => {
        this.pageData.set(data);
        this.courses.set(data.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  resetAndLoad() {
    this.currentPage.set(0);
    this.loadCourses();
  }

  changePage(page: number) {
    this.currentPage.set(page);
    this.loadCourses();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getPages(): number[] {
    const total = this.pageData()?.totalPages ?? 0;
    return Array.from({ length: total }, (_, i) => i);
  }
}
