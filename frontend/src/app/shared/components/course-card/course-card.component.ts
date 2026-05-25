import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Course } from '../../../core/models';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a [routerLink]="['/formations', course.id]" class="course-card">
      <div class="card-thumb">
        @if (course.thumbnailUrl) {
          <img [src]="course.thumbnailUrl" [alt]="course.title" loading="lazy" />
        } @else {
          <div class="thumb-placeholder">
            <span>◈</span>
          </div>
        }
        <div class="card-overlay">
          <span class="card-level badge" [class]="levelClass">{{ levelLabel }}</span>
        </div>
        @if (course.isEnrolled) {
          <div class="enrolled-badge"><span>✓</span> Inscrit</div>
        }
      </div>

      <div class="card-body">
        <h3 class="card-title">{{ course.title }}</h3>
        <p class="card-desc">{{ course.shortDescription || course.description | slice:0:90 }}...</p>

        <div class="card-meta">
          <span class="meta-item">
            <span class="meta-icon">▶</span>
            {{ course.totalLessons }} leçons
          </span>
          @if (course.durationHours) {
            <span class="meta-item">
              <span class="meta-icon">◷</span>
              {{ course.durationHours }}h
            </span>
          }
          <span class="meta-item">
            <span class="meta-icon">👤</span>
            {{ course.enrollmentCount }}
          </span>
        </div>

        <div class="card-footer">
          <div class="card-price">
            @if (course.price === 0) {
              <span class="price-free">Gratuit</span>
            } @else {
              <span class="price-amount">{{ course.price | currency:course.currency:'symbol':'1.0-0' }}</span>
            }
          </div>
          <span class="card-cta">Voir la formation →</span>
        </div>
      </div>
    </a>
  `,
  styles: [`
    .course-card {
      display: flex;
      flex-direction: column;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      text-decoration: none;
      transition: all var(--transition);
      height: 100%;

      &:hover {
        border-color: var(--border-strong);
        box-shadow: var(--shadow-gold);
        transform: translateY(-3px);

        .card-cta { color: var(--gold-light); }
        .card-thumb img { transform: scale(1.04); }
      }
    }

    .card-thumb {
      position: relative;
      aspect-ratio: 16/9;
      overflow: hidden;
      background: var(--obsidian-3);

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.5s ease;
      }
    }

    .thumb-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--obsidian-3), var(--obsidian-4));
      font-size: 3rem;
      color: var(--gold-dim);
      opacity: 0.5;
    }

    .card-overlay {
      position: absolute;
      top: 12px; left: 12px;
    }

    .card-level {
      backdrop-filter: blur(8px);
      background: rgba(10,10,10,0.75) !important;
      border: 1px solid var(--border);
    }

    .enrolled-badge {
      position: absolute;
      top: 12px; right: 12px;
      background: rgba(46, 204, 113, 0.15);
      border: 1px solid rgba(46, 204, 113, 0.3);
      color: var(--success);
      font-size: 0.7rem;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 100px;
      backdrop-filter: blur(8px);
    }

    .card-body {
      display: flex;
      flex-direction: column;
      flex: 1;
      padding: 20px;
      gap: 10px;
    }

    .card-title {
      font-family: var(--font-display);
      font-size: 1.15rem;
      font-weight: 600;
      color: var(--text-primary);
      line-height: 1.25;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-desc {
      font-size: 0.825rem;
      color: var(--text-muted);
      line-height: 1.6;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-meta {
      display: flex;
      gap: 14px;
      flex-wrap: wrap;
      margin-top: auto;
      padding-top: 8px;
      border-top: 1px solid var(--border);
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 0.75rem;
      color: var(--text-muted);
      .meta-icon { font-size: 0.7rem; }
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .price-amount {
      font-family: var(--font-display);
      font-size: 1.4rem;
      font-weight: 700;
      color: var(--gold);
    }

    .price-free {
      font-family: var(--font-mono);
      font-size: 0.85rem;
      color: var(--success);
      border: 1px solid rgba(46,204,113,0.3);
      padding: 4px 10px;
      border-radius: 100px;
    }

    .card-cta {
      font-size: 0.8rem;
      color: var(--gold-dim);
      font-weight: 500;
      transition: color var(--transition);
    }
  `]
})
export class CourseCardComponent {
  @Input({ required: true }) course!: Course;

  get levelLabel(): string {
    const map: Record<string, string> = {
      BEGINNER: 'Débutant',
      INTERMEDIATE: 'Intermédiaire',
      ADVANCED: 'Avancé'
    };
    return map[this.course.level] ?? this.course.level;
  }

  get levelClass(): string {
    return { BEGINNER: 'badge-success', INTERMEDIATE: 'badge-info', ADVANCED: 'badge-gold' }[this.course.level] ?? '';
  }
}
