import { Component, OnInit, OnDestroy, signal, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { VideoAccess } from '../../../core/models';

@Component({
  selector: 'app-lesson-view',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="lesson-wrapper">
      <!-- Top Bar -->
      <div class="lesson-topbar">
        <a routerLink="/student/mes-formations" class="back-btn">
          ← Mes formations
        </a>
        <div class="lesson-topbar-title">{{ lessonTitle() }}</div>
        <div class="topbar-actions">
          @if (isCompleted()) {
            <span class="badge badge-success">✓ Terminé</span>
          } @else {
            <button class="btn btn-outline btn-sm" (click)="markComplete()">
              Marquer comme terminé
            </button>
          }
        </div>
      </div>

      <!-- Main Content -->
      <div class="lesson-content">
        <!-- Video Player -->
        <div class="video-section">
          @if (videoLoading()) {
            <div class="video-loading">
              <div class="spinner"></div>
              <p>Chargement de la vidéo...</p>
            </div>
          } @else if (videoError()) {
            <div class="video-error">
              <span class="error-icon">⚠</span>
              <p>{{ videoError() }}</p>
              <button class="btn btn-outline btn-sm" (click)="loadVideo()">Réessayer</button>
            </div>
          } @else if (videoAccess()) {
            <div class="player-container">
              <video
                #videoEl
                class="video-player"
                [src]="videoAccess()!.signedUrl"
                controls
                controlsList="nodownload"
                disablePictureInPicture
                preload="metadata"
                (timeupdate)="onTimeUpdate()"
                (ended)="onVideoEnded()"
                (loadedmetadata)="onLoaded()">
                Votre navigateur ne supporte pas la lecture vidéo.
              </video>
            </div>
          }
        </div>

        <!-- Sidebar: Lesson List -->
        <aside class="lesson-sidebar">
          <div class="sidebar-header">
            <h3>Contenu du cours</h3>
          </div>
          <div class="sidebar-body">
            @for (mod of modules(); track mod.id) {
              <div class="sidebar-module">
                <div class="sidebar-module-title">{{ mod.title }}</div>
                @for (lesson of mod.lessons; track lesson.id) {
                  <a
                    [routerLink]="['/student/lecon', lesson.id]"
                    class="sidebar-lesson"
                    [class.active]="lesson.id === currentLessonId()"
                    [class.completed]="lesson.isCompleted">
                    <span class="lesson-status">
                      @if (lesson.isCompleted) { ✓ }
                      @else if (lesson.id === currentLessonId()) { ▶ }
                      @else { ○ }
                    </span>
                    <span class="sidebar-lesson-title">{{ lesson.title }}</span>
                    @if (lesson.durationSeconds) {
                      <span class="sidebar-duration">{{ formatDuration(lesson.durationSeconds) }}</span>
                    }
                  </a>
                }
              </div>
            }
          </div>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .lesson-wrapper {
      display: flex;
      flex-direction: column;
      height: 100vh;
      padding-top: 72px;
      background: var(--obsidian);
    }

    /* Top bar */
    .lesson-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      height: 52px;
      padding: 0 20px;
      background: var(--obsidian-2);
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;

      @media (max-width: 768px) {
        .topbar-actions { display: none; }
        .lesson-topbar-title { font-size: 0.8rem; }
      }
    }

    .back-btn {
      font-size: 0.82rem;
      color: var(--text-muted);
      text-decoration: none;
      white-space: nowrap;
      transition: color var(--transition);
      &:hover { color: var(--text-primary); }
    }

    .lesson-topbar-title {
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
      text-align: center;
    }

    .topbar-actions { flex-shrink: 0; }

    /* Content layout */
    .lesson-content {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    /* Video section */
    .video-section {
      flex: 1;
      background: #000;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .video-loading, .video-error {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      color: var(--text-muted);
      p { font-size: 0.9rem; }
    }

    .error-icon { font-size: 2rem; color: var(--danger); }

    .player-container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .video-player {
      width: 100%;
      height: 100%;
      max-height: calc(100vh - 72px - 52px);
      object-fit: contain;
      /* Empêche le clic droit sur la vidéo */
      -webkit-user-select: none;
      user-select: none;
    }

    /* Sidebar */
    .lesson-sidebar {
      width: 340px;
      flex-shrink: 0;
      background: var(--obsidian-2);
      border-left: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      overflow: hidden;

      @media (max-width: 1024px) { display: none; }
    }

    .sidebar-header {
      padding: 16px 20px;
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
      h3 { font-size: 0.9rem; font-weight: 600; }
    }

    .sidebar-body {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
    }

    .sidebar-module {
      margin-bottom: 4px;

      .sidebar-module-title {
        padding: 10px 12px 6px;
        font-family: var(--font-mono);
        font-size: 0.68rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--text-muted);
      }
    }

    .sidebar-lesson {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 12px;
      border-radius: var(--radius-sm);
      text-decoration: none;
      color: var(--text-secondary);
      font-size: 0.82rem;
      transition: all var(--transition);
      cursor: pointer;

      &:hover { background: var(--obsidian-3); color: var(--text-primary); }

      &.active {
        background: rgba(201,168,76,0.1);
        border: 1px solid var(--border-strong);
        color: var(--gold);

        .lesson-status { color: var(--gold); }
      }

      &.completed { color: var(--text-muted);
        .lesson-status { color: var(--success); }
      }
    }

    .lesson-status {
      width: 16px;
      font-size: 0.7rem;
      flex-shrink: 0;
      text-align: center;
    }

    .sidebar-lesson-title {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .sidebar-duration {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: var(--text-muted);
      flex-shrink: 0;
    }
  `]
})
export class LessonViewComponent implements OnInit, OnDestroy {
  @ViewChild('videoEl') videoEl!: ElementRef<HTMLVideoElement>;

  videoAccess = signal<VideoAccess | null>(null);
  videoLoading = signal(true);
  videoError = signal('');
  isCompleted = signal(false);
  lessonTitle = signal('');
  currentLessonId = signal('');
  modules = signal<any[]>([]);

  private progressInterval?: ReturnType<typeof setInterval>;
  private lastSavedPosition = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService
  ) {}

  ngOnInit() {
    const lessonId = this.route.snapshot.paramMap.get('lessonId')!;
    this.currentLessonId.set(lessonId);
    this.loadVideo();
    // Sauvegarde de la progression toutes les 15 secondes
    this.progressInterval = setInterval(() => this.saveProgress(false), 15000);
  }

  ngOnDestroy() {
    if (this.progressInterval) clearInterval(this.progressInterval);
    this.saveProgress(false);
  }

  loadVideo() {
    const lessonId = this.currentLessonId();
    this.videoLoading.set(true);
    this.videoError.set('');

    this.api.getLessonVideo(lessonId).subscribe({
      next: access => {
        this.videoAccess.set(access);
        this.videoLoading.set(false);
      },
      error: err => {
        this.videoLoading.set(false);
        this.videoError.set(
          err?.error?.message || 'Impossible de charger la vidéo. Vérifiez votre inscription.'
        );
      }
    });
  }

  onLoaded() {
    const video = this.videoEl?.nativeElement;
    if (video && this.videoAccess()?.durationSeconds) {
      // Restaure la position de lecture
      // (lastPosition stocké côté serveur — à récupérer si besoin)
    }
  }

  onTimeUpdate() {
    const video = this.videoEl?.nativeElement;
    if (!video) return;
    const pos = Math.floor(video.currentTime);
    // Sauvegarde auto toutes les 30 secondes de lecture
    if (pos - this.lastSavedPosition >= 30) {
      this.saveProgress(false);
      this.lastSavedPosition = pos;
    }
  }

  onVideoEnded() {
    this.saveProgress(true);
    this.isCompleted.set(true);
  }

  markComplete() {
    this.saveProgress(true);
    this.isCompleted.set(true);
  }

  private saveProgress(completed: boolean) {
    const video = this.videoEl?.nativeElement;
    const lessonId = this.currentLessonId();
    if (!lessonId) return;

    const watchSeconds = video ? Math.floor(video.currentTime) : 0;
    const lastPosition = watchSeconds;

    this.api.updateProgress(lessonId, { watchSeconds, lastPosition, isCompleted: completed }).subscribe();
  }

  formatDuration(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}
