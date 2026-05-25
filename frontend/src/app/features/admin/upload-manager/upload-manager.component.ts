import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-upload-manager',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="admin-wrapper">
      <aside class="admin-sidebar">
        <div class="sidebar-brand"><span style="color:var(--gold)">◈</span><span class="brand-text">Admin</span></div>
        <nav class="sidebar-nav">
          <a routerLink="/admin" class="nav-item">📊 Dashboard</a>
          <a routerLink="/admin/formations/creer" class="nav-item active">📤 Upload</a>
          <a routerLink="/admin/utilisateurs" class="nav-item">👥 Utilisateurs</a>
        </nav>
      </aside>

      <main class="admin-main">
        <div class="admin-topbar">
          <div>
            <a routerLink="/admin" class="back-link">← Dashboard</a>
            <h1>Upload de contenu</h1>
            <p class="topbar-sub">Leçon ID : <code>{{ lessonId() }}</code></p>
          </div>
        </div>

        <div class="upload-grid">

          <!-- Video Upload -->
          <div class="upload-card">
            <div class="upload-card-header">
              <span class="upload-type-icon">🎬</span>
              <div>
                <h2>Vidéo de la leçon</h2>
                <p>MP4 ou WebM — max 2 GB</p>
              </div>
            </div>

            @if (videoUploaded()) {
              <div class="upload-success">
                <span class="success-icon">✓</span>
                <div>
                  <strong>Vidéo uploadée avec succès</strong>
                  <span>{{ videoFileName() }}</span>
                </div>
              </div>
            }

            <div
              class="drop-zone"
              [class.dragging]="videoDragging()"
              [class.has-file]="videoFile()"
              (dragover)="onDragOver($event, 'video')"
              (dragleave)="videoDragging.set(false)"
              (drop)="onDrop($event, 'video')">
              @if (videoFile()) {
                <div class="file-preview">
                  <span class="file-icon">🎬</span>
                  <div class="file-info">
                    <strong>{{ videoFile()!.name }}</strong>
                    <span>{{ formatSize(videoFile()!.size) }}</span>
                  </div>
                  <button class="btn btn-ghost btn-sm" (click)="videoFile.set(null)">✕</button>
                </div>
              } @else {
                <div class="drop-content">
                  <span class="drop-icon">📤</span>
                  <p>Glissez votre vidéo ici</p>
                  <span class="drop-or">ou</span>
                  <label class="btn btn-outline btn-sm" style="cursor:pointer">
                    Parcourir
                    <input type="file" accept="video/mp4,video/webm" (change)="onFileSelect($event, 'video')" hidden />
                  </label>
                </div>
              }
            </div>

            @if (videoProgress() > 0 && videoProgress() < 100) {
              <div class="upload-progress-wrap">
                <div class="upload-progress-bar">
                  <div class="upload-progress-fill" [style.width.%]="videoProgress()"></div>
                </div>
                <span class="upload-progress-pct">{{ videoProgress() }}%</span>
              </div>
            }

            <button
              class="btn btn-primary btn-block"
              [disabled]="!videoFile() || videoUploading()"
              (click)="uploadVideo()">
              <span>{{ videoUploading() ? 'Upload en cours...' : 'Uploader la vidéo' }}</span>
            </button>
          </div>

          <!-- Document Upload -->
          <div class="upload-card">
            <div class="upload-card-header">
              <span class="upload-type-icon">📄</span>
              <div>
                <h2>Documents PDF</h2>
                <p>PDF uniquement — max 50 MB</p>
              </div>
            </div>

            <!-- Uploaded docs list -->
            @if (uploadedDocs().length > 0) {
              <div class="docs-list">
                @for (doc of uploadedDocs(); track doc.name) {
                  <div class="doc-item">
                    <span class="doc-icon">📄</span>
                    <span class="doc-name">{{ doc.name }}</span>
                    <span class="doc-size">{{ formatSize(doc.size) }}</span>
                  </div>
                }
              </div>
            }

            <div
              class="drop-zone"
              [class.dragging]="docDragging()"
              [class.has-file]="docFile()"
              (dragover)="onDragOver($event, 'doc')"
              (dragleave)="docDragging.set(false)"
              (drop)="onDrop($event, 'doc')">
              @if (docFile()) {
                <div class="file-preview">
                  <span class="file-icon">📄</span>
                  <div class="file-info">
                    <strong>{{ docFile()!.name }}</strong>
                    <span>{{ formatSize(docFile()!.size) }}</span>
                  </div>
                  <button class="btn btn-ghost btn-sm" (click)="docFile.set(null)">✕</button>
                </div>
              } @else {
                <div class="drop-content">
                  <span class="drop-icon">📤</span>
                  <p>Glissez votre PDF ici</p>
                  <span class="drop-or">ou</span>
                  <label class="btn btn-outline btn-sm" style="cursor:pointer">
                    Parcourir
                    <input type="file" accept="application/pdf" (change)="onFileSelect($event, 'doc')" hidden />
                  </label>
                </div>
              }
            </div>

            <button
              class="btn btn-primary btn-block"
              [disabled]="!docFile() || docUploading()"
              (click)="uploadDoc()">
              <span>{{ docUploading() ? 'Upload en cours...' : 'Uploader le PDF' }}</span>
            </button>
          </div>
        </div>

        <!-- Security Info -->
        <div class="security-info">
          <div class="security-icon">🔒</div>
          <div>
            <strong>Stockage sécurisé</strong>
            <p>
              Les fichiers sont stockés dans un bucket privé sur Cloudflare R2.
              Les vidéos ne sont jamais accessibles via URL publique — le backend génère
              des Signed URLs temporaires (30 min) uniquement pour les étudiants inscrits.
            </p>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .admin-wrapper { display:flex; min-height:100vh; padding-top:72px; }

    .admin-sidebar {
      width: 220px; flex-shrink: 0;
      background: var(--obsidian-2); border-right: 1px solid var(--border);
      position: fixed; top: 72px; left: 0; bottom: 0;
      display: flex; flex-direction: column; padding: 16px 0;
      @media (max-width: 768px) { display: none; }
    }

    .sidebar-brand {
      display: flex; align-items: center; gap: 10px;
      padding: 8px 16px 20px; border-bottom: 1px solid var(--border); margin-bottom: 8px;
      .brand-text { font-family: var(--font-mono); font-size: 0.8rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gold); }
    }

    .sidebar-nav { display: flex; flex-direction: column; gap: 2px; padding: 0 8px; }
    .nav-item {
      display: flex; align-items: center; gap: 10px; padding: 10px 12px;
      border-radius: var(--radius-sm); font-size: 0.85rem; color: var(--text-secondary);
      text-decoration: none; transition: all var(--transition);
      &:hover { background: var(--obsidian-3); color: var(--text-primary); }
      &.active { background: rgba(201,168,76,0.1); color: var(--gold); border: 1px solid rgba(201,168,76,0.15); }
    }

    .admin-main { flex: 1; margin-left: 220px; padding: 32px; @media (max-width: 768px) { margin-left: 0; padding: 16px; } }

    .admin-topbar {
      margin-bottom: 32px;
      .back-link { font-size: 0.8rem; color: var(--text-muted); text-decoration: none; display: block; margin-bottom: 4px; }
      h1 { font-size: 1.5rem; margin-bottom: 4px; }
      .topbar-sub { font-size: 0.8rem; color: var(--text-muted); code { font-family: var(--font-mono); color: var(--gold); } }
    }

    .upload-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 32px;
      @media (max-width: 768px) { grid-template-columns: 1fr; }
    }

    .upload-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .upload-card-header {
      display: flex;
      align-items: flex-start;
      gap: 14px;

      .upload-type-icon { font-size: 1.8rem; flex-shrink: 0; }

      h2 { font-size: 1.1rem; margin-bottom: 2px; }
      p  { font-size: 0.8rem; color: var(--text-muted); }
    }

    .upload-success {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      background: rgba(46,204,113,0.08);
      border: 1px solid rgba(46,204,113,0.2);
      border-radius: var(--radius-sm);

      .success-icon {
        width: 28px; height: 28px;
        border-radius: 50%;
        background: rgba(46,204,113,0.15);
        color: var(--success);
        display: flex; align-items: center; justify-content: center;
        font-size: 0.8rem; flex-shrink: 0;
      }

      strong { display: block; font-size: 0.875rem; color: var(--success); margin-bottom: 2px; }
      span   { font-size: 0.78rem; color: var(--text-muted); }
    }

    .drop-zone {
      border: 2px dashed var(--border);
      border-radius: var(--radius);
      padding: 32px 20px;
      text-align: center;
      transition: all var(--transition);
      cursor: pointer;

      &.dragging {
        border-color: var(--gold);
        background: rgba(201,168,76,0.05);
      }

      &.has-file {
        border-style: solid;
        border-color: var(--border-strong);
        padding: 16px;
      }
    }

    .drop-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;

      .drop-icon { font-size: 2rem; opacity: 0.5; }
      p { font-size: 0.875rem; color: var(--text-secondary); }
      .drop-or { font-size: 0.75rem; color: var(--text-muted); }
    }

    .file-preview {
      display: flex;
      align-items: center;
      gap: 12px;

      .file-icon { font-size: 1.5rem; }

      .file-info {
        flex: 1;
        text-align: left;
        strong { display: block; font-size: 0.875rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px; }
        span   { font-size: 0.75rem; color: var(--text-muted); }
      }
    }

    .upload-progress-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .upload-progress-bar {
      flex: 1;
      height: 6px;
      background: var(--obsidian-5);
      border-radius: 3px;
      overflow: hidden;
    }

    .upload-progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--gold-dim), var(--gold));
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .upload-progress-pct {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--gold);
      white-space: nowrap;
    }

    .docs-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .doc-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: var(--obsidian-3);
      border-radius: var(--radius-sm);

      .doc-icon { font-size: 0.9rem; }
      .doc-name { flex: 1; font-size: 0.82rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .doc-size { font-size: 0.72rem; color: var(--text-muted); font-family: var(--font-mono); white-space: nowrap; }
    }

    .security-info {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 20px 24px;
      background: rgba(201,168,76,0.04);
      border: 1px solid rgba(201,168,76,0.12);
      border-radius: var(--radius);

      .security-icon { font-size: 1.5rem; flex-shrink: 0; }

      strong { display: block; font-size: 0.9rem; color: var(--gold); margin-bottom: 6px; }
      p { font-size: 0.82rem; color: var(--text-secondary); line-height: 1.7; }
    }
  `]
})
export class UploadManagerComponent implements OnInit {
  lessonId = signal('');
  videoFile = signal<File | null>(null);
  docFile = signal<File | null>(null);
  videoUploading = signal(false);
  docUploading = signal(false);
  videoProgress = signal(0);
  videoDragging = signal(false);
  docDragging = signal(false);
  videoUploaded = signal(false);
  videoFileName = signal('');
  uploadedDocs = signal<{ name: string; size: number }[]>([]);

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit() {
    this.lessonId.set(this.route.snapshot.paramMap.get('lessonId') ?? '');
  }

  onDragOver(e: DragEvent, type: 'video' | 'doc') {
    e.preventDefault();
    type === 'video' ? this.videoDragging.set(true) : this.docDragging.set(true);
  }

  onDrop(e: DragEvent, type: 'video' | 'doc') {
    e.preventDefault();
    this.videoDragging.set(false);
    this.docDragging.set(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) type === 'video' ? this.videoFile.set(file) : this.docFile.set(file);
  }

  onFileSelect(e: Event, type: 'video' | 'doc') {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) type === 'video' ? this.videoFile.set(file) : this.docFile.set(file);
  }

  uploadVideo() {
    const file = this.videoFile();
    if (!file || !this.lessonId()) return;
    this.videoUploading.set(true);
    this.videoProgress.set(10);

    // Simule la progression (l'API réelle envoie en une fois)
    const interval = setInterval(() => {
      this.videoProgress.update(v => Math.min(v + 8, 90));
    }, 400);

    this.api.uploadVideo(this.lessonId(), file).subscribe({
      next: () => {
        clearInterval(interval);
        this.videoProgress.set(100);
        this.videoUploading.set(false);
        this.videoUploaded.set(true);
        this.videoFileName.set(file.name);
        this.videoFile.set(null);
      },
      error: () => {
        clearInterval(interval);
        this.videoUploading.set(false);
        this.videoProgress.set(0);
      }
    });
  }

  uploadDoc() {
    const file = this.docFile();
    if (!file || !this.lessonId()) return;
    this.docUploading.set(true);

    this.api.uploadDocument(file, this.lessonId()).subscribe({
      next: () => {
        this.docUploading.set(false);
        this.uploadedDocs.update(list => [...list, { name: file.name, size: file.size }]);
        this.docFile.set(null);
      },
      error: () => this.docUploading.set(false)
    });
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }
}
