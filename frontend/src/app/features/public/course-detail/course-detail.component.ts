import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Course } from '../../../core/models';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (loading()) {
      <div class="loading-center" style="min-height: 100vh;">
        <div class="spinner"></div>
      </div>
    } @else if (course()) {
      <div class="detail-wrapper">
        <!-- Hero Header -->
        <div class="detail-hero">
          <div class="detail-hero-bg">
            @if (course()!.thumbnailUrl) {
              <img [src]="course()!.thumbnailUrl" [alt]="course()!.title" class="bg-image" />
            }
            <div class="bg-overlay"></div>
          </div>
          <div class="container detail-hero-content">
            <div class="breadcrumb">
              <a routerLink="/formations">Formations</a>
              <span>→</span>
              <span>{{ course()!.title }}</span>
            </div>
            <div class="detail-badge-row">
              <span class="badge badge-gold">{{ levelLabel }}</span>
              <span class="badge" style="background: rgba(255,255,255,0.08); color: var(--text-secondary);">
                {{ course()!.language.toUpperCase() }}
              </span>
            </div>
            <h1 class="detail-title">{{ course()!.title }}</h1>
            <p class="detail-sub">{{ course()!.shortDescription }}</p>

            <div class="detail-meta-row">
              <span class="meta-chip">▶ {{ course()!.totalLessons }} leçons</span>
              @if (course()!.durationHours) {
                <span class="meta-chip">◷ {{ course()!.durationHours }}h de contenu</span>
              }
              <span class="meta-chip">👤 {{ course()!.enrollmentCount }} étudiants</span>
            </div>

            <div class="instructor-line">
              <div class="mini-avatar">{{ instructorInitials }}</div>
              <span>Par <strong>{{ course()!.instructor.firstName }} {{ course()!.instructor.lastName }}</strong></span>
            </div>
          </div>
        </div>

        <!-- Body -->
        <div class="container detail-body">
          <div class="detail-main">

            <!-- Description -->
            <div class="detail-card">
              <h2>À propos de cette formation</h2>
              <div class="gold-divider"></div>
              <p class="desc-text">{{ course()!.description }}</p>
            </div>

            <!-- Programme -->
            <div class="detail-card">
              <h2>Programme</h2>
              <div class="gold-divider"></div>
              @if (course()!.modules && course()!.modules!.length > 0) {
                <div class="curriculum">
                  @for (mod of course()!.modules!; track mod.id; let mi = $index) {
                    <div class="module-block">
                      <button class="module-header" (click)="toggleModule(mi)">
                        <div class="module-left">
                          <span class="module-num">{{ mi + 1 }}</span>
                          <strong>{{ mod.title }}</strong>
                        </div>
                        <span class="module-count">{{ mod.lessons.length }} leçon{{ mod.lessons.length > 1 ? 's' : '' }}</span>
                      </button>
                      @if (openModules().has(mi)) {
                        <div class="module-lessons">
                          @for (lesson of mod.lessons; track lesson.id) {
                            <div class="lesson-item">
                              <div class="lesson-left">
                                <span class="lesson-icon">
                                  @if (lesson.isFreePreview) { 👁️ } @else { 🔒 }
                                </span>
                                <span class="lesson-title">{{ lesson.title }}</span>
                                @if (lesson.isFreePreview) {
                                  <span class="free-badge">Aperçu gratuit</span>
                                }
                              </div>
                              @if (lesson.durationSeconds) {
                                <span class="lesson-duration">{{ formatDuration(lesson.durationSeconds) }}</span>
                              }
                            </div>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>
              } @else {
                <p class="text-muted">Programme en cours de préparation.</p>
              }
            </div>
          </div>

          <!-- Sidebar -->
          <div class="detail-sidebar">
            <div class="purchase-card">
              <div class="purchase-thumb">
                @if (course()!.thumbnailUrl) {
                  <img [src]="course()!.thumbnailUrl" [alt]="course()!.title" />
                } @else {
                  <div class="thumb-ph"><span>◈</span></div>
                }
              </div>

              <div class="purchase-body">
                <div class="purchase-price">
                  @if (course()!.price === 0) {
                    <span class="price-free-lg">Gratuit</span>
                  } @else {
                    <span class="price-lg">{{ course()!.price | currency:course()!.currency:'symbol':'1.0-0' }}</span>
                  }
                </div>

                @if (course()!.isEnrolled) {
                  <div class="enrolled-info">
                    <span class="enrolled-check">✓</span>
                    <span>Vous êtes inscrit à cette formation</span>
                  </div>
                  <a routerLink="/student/mes-formations" class="btn btn-primary btn-block">
                    <span>Accéder aux cours</span>
                  </a>
                } @else if (auth.isAuthenticated()) {
                  <button class="btn btn-primary btn-block" (click)="enroll()" [disabled]="enrolling()">
                    <span>{{ enrolling() ? 'Traitement...' : (course()!.price === 0 ? 'S\'inscrire gratuitement' : 'Acheter maintenant') }}</span>
                  </button>
                } @else {
                  <a routerLink="/login" class="btn btn-primary btn-block">
                    <span>Se connecter pour s'inscrire</span>
                  </a>
                  <a routerLink="/register" class="btn btn-outline btn-block" style="margin-top: 8px;">
                    Créer un compte
                  </a>
                }

                <div class="purchase-includes">
                  <h4>Cette formation inclut :</h4>
                  <ul>
                    <li>▶ {{ course()!.totalLessons }} vidéos HD</li>
                    @if (course()!.durationHours) {
                      <li>◷ {{ course()!.durationHours }}h de contenu</li>
                    }
                    <li>📄 Ressources PDF téléchargeables</li>
                    <li>♾️ Accès à vie</li>
                    <li>📱 Accès mobile & desktop</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .detail-wrapper { padding-top: 72px; }

    .detail-hero {
      position: relative;
      background: var(--obsidian-2);
      padding: 60px 0 48px;
      overflow: hidden;
    }

    .detail-hero-bg {
      position: absolute;
      inset: 0;

      .bg-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.06;
        filter: blur(8px);
      }

      .bg-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, var(--obsidian-2) 0%, rgba(17,17,17,0.85) 100%);
      }
    }

    .detail-hero-content {
      position: relative;
      z-index: 1;
      max-width: 800px;
    }

    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 20px;
      a { color: var(--gold-dim); &:hover { color: var(--gold); } }
    }

    .detail-badge-row { display: flex; gap: 8px; margin-bottom: 16px; }

    .detail-title {
      font-size: clamp(1.8rem, 4vw, 3rem);
      margin-bottom: 16px;
      line-height: 1.15;
    }

    .detail-sub {
      font-size: 1.05rem;
      color: var(--text-secondary);
      max-width: 640px;
      margin-bottom: 20px;
      line-height: 1.75;
    }

    .detail-meta-row {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 20px;

      .meta-chip {
        font-size: 0.8rem;
        color: var(--text-muted);
        background: rgba(255,255,255,0.04);
        border: 1px solid var(--border);
        padding: 6px 12px;
        border-radius: 100px;
      }
    }

    .instructor-line {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.875rem;
      color: var(--text-secondary);
      strong { color: var(--text-primary); }
    }

    .mini-avatar {
      width: 28px; height: 28px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--gold-dim), var(--gold));
      color: var(--obsidian);
      font-size: 0.7rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .detail-body {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 40px;
      padding-top: 48px;
      padding-bottom: 80px;
      align-items: start;

      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
        .detail-sidebar { order: -1; }
      }
    }

    .detail-main { display: flex; flex-direction: column; gap: 24px; }

    .detail-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 32px;

      h2 { font-size: 1.4rem; margin-bottom: 12px; }
    }

    .desc-text { font-size: 0.95rem; line-height: 1.85; white-space: pre-line; }

    /* Curriculum */
    .curriculum { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }

    .module-block {
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      overflow: hidden;
    }

    .module-header {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      background: var(--obsidian-3);
      border: none;
      cursor: pointer;
      color: var(--text-primary);
      font-family: var(--font-body);
      transition: background var(--transition);

      &:hover { background: var(--obsidian-4); }

      .module-left { display: flex; align-items: center; gap: 12px; }
      .module-num {
        width: 24px; height: 24px;
        border-radius: 50%;
        background: rgba(201,168,76,0.1);
        border: 1px solid var(--border-strong);
        color: var(--gold);
        font-size: 0.7rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      strong { font-size: 0.9rem; text-align: left; }
      .module-count { font-size: 0.78rem; color: var(--text-muted); white-space: nowrap; }
    }

    .module-lessons { border-top: 1px solid var(--border); }

    .lesson-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 11px 16px;
      border-bottom: 1px solid rgba(255,255,255,0.03);
      &:last-child { border-bottom: none; }

      .lesson-left { display: flex; align-items: center; gap: 10px; }
      .lesson-icon { font-size: 0.85rem; }
      .lesson-title { font-size: 0.85rem; color: var(--text-secondary); }
      .lesson-duration { font-size: 0.75rem; color: var(--text-muted); font-family: var(--font-mono); }
    }

    .free-badge {
      font-size: 0.65rem;
      font-weight: 600;
      color: var(--success);
      background: rgba(46,204,113,0.1);
      border: 1px solid rgba(46,204,113,0.2);
      padding: 2px 7px;
      border-radius: 100px;
      letter-spacing: 0.04em;
    }

    /* Purchase Sidebar */
    .purchase-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      position: sticky;
      top: 88px;
    }

    .purchase-thumb {
      aspect-ratio: 16/9;
      overflow: hidden;
      background: var(--obsidian-3);

      img { width: 100%; height: 100%; object-fit: cover; }
      .thumb-ph {
        width: 100%; height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 3rem;
        color: var(--gold-dim);
        opacity: 0.3;
      }
    }

    .purchase-body { padding: 24px; }

    .purchase-price { margin-bottom: 20px; }
    .price-lg {
      font-family: var(--font-display);
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--gold);
    }
    .price-free-lg {
      font-family: var(--font-mono);
      font-size: 1.2rem;
      color: var(--success);
    }

    .enrolled-info {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: rgba(46,204,113,0.08);
      border: 1px solid rgba(46,204,113,0.2);
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      color: var(--success);
      margin-bottom: 12px;

      .enrolled-check {
        width: 20px; height: 20px;
        border-radius: 50%;
        background: rgba(46,204,113,0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.7rem;
        flex-shrink: 0;
      }
    }

    .purchase-includes {
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid var(--border);

      h4 { font-family: var(--font-mono); font-size: 0.7rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 12px; }

      ul { list-style: none; display: flex; flex-direction: column; gap: 8px; }
      li { font-size: 0.85rem; color: var(--text-secondary); }
    }
  `]
})
export class CourseDetailComponent implements OnInit {
  course = signal<Course | null>(null);
  loading = signal(true);
  enrolling = signal(false);
  openModules = signal(new Set<number>([0]));

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.api.getCourse(id).subscribe({
      next: c => { this.course.set(c); this.loading.set(false); },
      error: () => { this.loading.set(false); this.router.navigate(['/formations']); }
    });
  }

  toggleModule(idx: number) {
    const s = new Set(this.openModules());
    s.has(idx) ? s.delete(idx) : s.add(idx);
    this.openModules.set(s);
  }

  enroll() {
    if (!this.course()) return;
    this.enrolling.set(true);
    this.api.enroll(this.course()!.id).subscribe({
      next: () => {
        this.enrolling.set(false);
        this.router.navigate(['/student/mes-formations']);
      },
      error: () => this.enrolling.set(false)
    });
  }

  formatDuration(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  get levelLabel(): string {
    const labels: Record<string, string> = {
      BEGINNER: 'Débutant',
      INTERMEDIATE: 'Intermédiaire',
      ADVANCED: 'Avancé'
    };
    return labels[this.course()?.level ?? ''] || '';
  }

  get instructorInitials(): string {
    const i = this.course()?.instructor;
    return i ? `${i.firstName[0]}${i.lastName[0]}` : '?';
  }
}
