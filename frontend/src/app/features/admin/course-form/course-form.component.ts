import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-course-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="admin-wrapper">
      <!-- Sidebar mini -->
      <aside class="admin-sidebar">
        <div class="sidebar-brand">
          <span style="color:var(--gold);">◈</span>
          <span class="brand-text">Admin</span>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/admin" class="nav-item">📊 Dashboard</a>
          <a routerLink="/admin/formations/creer" class="nav-item active">➕ Formations</a>
          <a routerLink="/admin/utilisateurs" class="nav-item">👥 Utilisateurs</a>
        </nav>
      </aside>

      <main class="admin-main">
        <div class="admin-topbar">
          <div>
            <a routerLink="/admin" class="back-link">← Dashboard</a>
            <h1>{{ isEdit() ? 'Modifier la formation' : 'Créer une formation' }}</h1>
          </div>
          <div class="topbar-actions">
            @if (saved() && courseId()) {
              <a [routerLink]="['/formations', courseId()]" target="_blank" class="btn btn-ghost btn-sm">
                Aperçu ↗
              </a>
            }
            <button form="courseForm" type="submit" class="btn btn-primary btn-sm" [disabled]="saving()">
              <span>{{ saving() ? 'Sauvegarde...' : (isEdit() ? 'Mettre à jour' : 'Créer') }}</span>
            </button>
          </div>
        </div>

        @if (error()) {
          <div class="alert alert-error"><span>⚠</span> {{ error() }}</div>
        }
        @if (saved()) {
          <div class="alert alert-success"><span>✓</span> Formation sauvegardée avec succès</div>
        }

        <div class="form-layout">
          <!-- Main form -->
          <div class="form-main">
            <div class="form-card">
              <h2>Informations générales</h2>
              <form id="courseForm" [formGroup]="form" (ngSubmit)="submit()">
                <div class="form-group">
                  <label>Titre de la formation *</label>
                  <input type="text" formControlName="title" class="form-control"
                    [class.error]="isInvalid('title')" placeholder="Ex: Maîtriser l'analyse technique" />
                  @if (isInvalid('title')) { <span class="form-error">Titre requis</span> }
                </div>

                <div class="form-group">
                  <label>Description courte</label>
                  <input type="text" formControlName="shortDescription" class="form-control"
                    placeholder="Une phrase qui résume la formation (max 500 caractères)" />
                </div>

                <div class="form-group">
                  <label>Description complète *</label>
                  <textarea formControlName="description" class="form-control" rows="6"
                    [class.error]="isInvalid('description')"
                    placeholder="Décrivez en détail le contenu, les objectifs et ce que l'étudiant va apprendre..."></textarea>
                  @if (isInvalid('description')) { <span class="form-error">Description requise</span> }
                </div>
              </form>
            </div>

            <!-- Modules section (seulement en mode édition) -->
            @if (isEdit() && courseId()) {
              <div class="form-card">
                <div class="modules-header">
                  <h2>Programme (Modules)</h2>
                  <button class="btn btn-outline btn-sm" (click)="showAddModule.set(true)">
                    + Ajouter un module
                  </button>
                </div>

                @if (showAddModule()) {
                  <div class="add-form">
                    <input type="text" [(ngModel)]="newModuleTitle" class="form-control"
                      placeholder="Titre du module" />
                    <div class="add-form-actions">
                      <button class="btn btn-primary btn-sm" (click)="addModule()">Créer</button>
                      <button class="btn btn-ghost btn-sm" (click)="showAddModule.set(false)">Annuler</button>
                    </div>
                  </div>
                }

                @if (modules().length === 0) {
                  <p class="empty-modules">Aucun module. Ajoutez le premier module du cours.</p>
                } @else {
                  @for (mod of modules(); track mod.id; let mi = $index) {
                    <div class="module-editor">
                      <div class="module-editor-head">
                        <span class="module-num">{{ mi + 1 }}</span>
                        <strong>{{ mod.title }}</strong>
                        <button class="btn btn-ghost btn-sm" (click)="toggleModuleOpen(mod.id)">
                          {{ openModuleId() === mod.id ? '▲ Fermer' : '▼ Leçons' }}
                        </button>
                      </div>

                      @if (openModuleId() === mod.id) {
                        <div class="module-lessons-editor">
                          @for (lesson of mod.lessons || []; track lesson.id) {
                            <div class="lesson-row-editor">
                              <span class="lesson-icon-sm">▶</span>
                              <span class="lesson-title-sm">{{ lesson.title }}</span>
                              <div class="lesson-editor-actions">
                                <a [routerLink]="['/admin/upload', lesson.id]" class="btn btn-ghost btn-sm">
                                  📤 Upload vidéo
                                </a>
                                <button class="btn btn-danger btn-sm" (click)="deleteLesson(lesson.id)">✕</button>
                              </div>
                            </div>
                          }
                          @if (showAddLesson() === mod.id) {
                            <div class="add-lesson-form">
                              <input type="text" [(ngModel)]="newLessonTitle" class="form-control"
                                placeholder="Titre de la leçon" />
                              <label class="checkbox-inline">
                                <input type="checkbox" [(ngModel)]="newLessonFree" />
                                Aperçu gratuit
                              </label>
                              <div class="add-form-actions">
                                <button class="btn btn-primary btn-sm" (click)="addLesson(mod.id)">Créer</button>
                                <button class="btn btn-ghost btn-sm" (click)="showAddLesson.set('')">Annuler</button>
                              </div>
                            </div>
                          } @else {
                            <button class="btn btn-ghost btn-sm add-lesson-btn" (click)="showAddLesson.set(mod.id)">
                              + Ajouter une leçon
                            </button>
                          }
                        </div>
                      }
                    </div>
                  }
                }
              </div>
            }
          </div>

          <!-- Sidebar options -->
          <div class="form-sidebar">
            <div class="form-card">
              <h3>Paramètres</h3>
              <form [formGroup]="form">
                <div class="form-group">
                  <label>Prix (€) *</label>
                  <input type="number" formControlName="price" class="form-control"
                    min="0" step="0.01" placeholder="0.00" />
                  <span class="form-hint">0 = gratuit</span>
                </div>

                <div class="form-group">
                  <label>Niveau</label>
                  <select formControlName="level" class="form-control">
                    <option value="BEGINNER">Débutant</option>
                    <option value="INTERMEDIATE">Intermédiaire</option>
                    <option value="ADVANCED">Avancé</option>
                  </select>
                </div>

                <div class="form-group">
                  <label>Langue</label>
                  <select formControlName="language" class="form-control">
                    <option value="fr">Français</option>
                    <option value="en">Anglais</option>
                  </select>
                </div>

                <div class="form-group">
                  <label>Durée estimée (heures)</label>
                  <input type="number" formControlName="durationHours" class="form-control"
                    min="0" step="0.5" placeholder="Ex: 8.5" />
                </div>

                <div class="toggle-row">
                  <div class="toggle-info">
                    <strong>Publier</strong>
                    <span>Visible sur le catalogue</span>
                  </div>
                  <label class="toggle-switch">
                    <input type="checkbox" formControlName="isPublished" />
                    <span class="toggle-thumb"></span>
                  </label>
                </div>

                <div class="toggle-row">
                  <div class="toggle-info">
                    <strong>Mise en avant</strong>
                    <span>Affiché sur la page d'accueil</span>
                  </div>
                  <label class="toggle-switch">
                    <input type="checkbox" formControlName="isFeatured" />
                    <span class="toggle-thumb"></span>
                  </label>
                </div>
              </form>
            </div>

            <!-- Image upload -->
            @if (isEdit() && courseId()) {
              <div class="form-card">
                <h3>Image de couverture</h3>
                <div class="thumb-preview">
                  @if (thumbnailPreview()) {
                    <img [src]="thumbnailPreview()" alt="Aperçu" />
                  } @else {
                    <div class="thumb-empty">
                      <span>◈</span>
                      <p>Aucune image</p>
                    </div>
                  }
                </div>
                <label class="upload-btn btn btn-outline btn-sm btn-block" style="margin-top: 12px; cursor: pointer;">
                  📷 Choisir une image
                  <input type="file" accept="image/*" (change)="onImageSelect($event)" hidden />
                </label>
                @if (imageUploading()) {
                  <div class="upload-progress">Envoi en cours...</div>
                }
              </div>
            }
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .admin-wrapper { display: flex; min-height: 100vh; padding-top: 72px; }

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
      display: flex; align-items: flex-start; justify-content: space-between;
      gap: 16px; margin-bottom: 24px;
      .back-link { font-size: 0.8rem; color: var(--text-muted); display: block; margin-bottom: 4px; text-decoration: none; &:hover { color: var(--text-secondary); } }
      h1 { font-size: 1.5rem; }
      .topbar-actions { display: flex; gap: 8px; align-items: center; }
    }

    .alert {
      display: flex; align-items: center; gap: 8px;
      padding: 12px 14px; border-radius: var(--radius-sm); font-size: 0.875rem; margin-bottom: 20px;
      &.alert-error  { background: rgba(231,76,60,0.1); border: 1px solid rgba(231,76,60,0.25); color: var(--danger); }
      &.alert-success { background: rgba(46,204,113,0.1); border: 1px solid rgba(46,204,113,0.25); color: var(--success); }
    }

    .form-layout {
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: 24px;
      align-items: start;
      @media (max-width: 1024px) { grid-template-columns: 1fr; }
    }

    .form-main { display: flex; flex-direction: column; gap: 20px; }
    .form-sidebar { display: flex; flex-direction: column; gap: 20px; position: sticky; top: 88px; }

    .form-card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 24px;
      h2 { font-size: 1.1rem; margin-bottom: 20px; }
      h3 { font-size: 0.95rem; margin-bottom: 16px; }
    }

    .form-hint { font-size: 0.75rem; color: var(--text-muted); display: block; margin-top: 4px; }

    /* Toggle */
    .toggle-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.04);
      &:last-child { border-bottom: none; }
      .toggle-info strong { display: block; font-size: 0.875rem; color: var(--text-primary); margin-bottom: 2px; }
      .toggle-info span  { font-size: 0.75rem; color: var(--text-muted); }
    }

    .toggle-switch {
      position: relative; width: 44px; height: 24px; cursor: pointer;
      input { opacity: 0; width: 0; height: 0; }
      .toggle-thumb {
        position: absolute; inset: 0;
        background: var(--obsidian-5); border-radius: 12px;
        border: 1px solid var(--border); transition: all var(--transition);
        &::after {
          content: ''; position: absolute;
          left: 3px; top: 3px;
          width: 16px; height: 16px;
          border-radius: 50%; background: var(--text-muted);
          transition: all var(--transition);
        }
      }
      input:checked + .toggle-thumb {
        background: rgba(201,168,76,0.15); border-color: var(--gold-dim);
        &::after { transform: translateX(20px); background: var(--gold); }
      }
    }

    /* Modules */
    .modules-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; h2 { margin-bottom: 0; } }

    .add-form {
      display: flex; flex-direction: column; gap: 8px;
      padding: 16px; background: var(--obsidian-3);
      border: 1px solid var(--border); border-radius: var(--radius-sm); margin-bottom: 12px;
    }
    .add-form-actions { display: flex; gap: 8px; }

    .empty-modules { color: var(--text-muted); font-size: 0.875rem; padding: 20px 0; text-align: center; }

    .module-editor {
      border: 1px solid var(--border); border-radius: var(--radius-sm);
      overflow: hidden; margin-bottom: 8px;

      .module-editor-head {
        display: flex; align-items: center; gap: 10px;
        padding: 12px 16px;
        background: var(--obsidian-3);
        .module-num {
          width: 22px; height: 22px; border-radius: 50%;
          background: rgba(201,168,76,0.1); border: 1px solid var(--border-strong);
          color: var(--gold); font-size: 0.65rem; font-weight: 700;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        strong { flex: 1; font-size: 0.875rem; }
      }
    }

    .module-lessons-editor { padding: 8px 16px 12px; border-top: 1px solid var(--border); }

    .lesson-row-editor {
      display: flex; align-items: center; gap: 10px;
      padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.03);
      &:last-child { border-bottom: none; }
      .lesson-icon-sm { font-size: 0.7rem; color: var(--text-muted); }
      .lesson-title-sm { flex: 1; font-size: 0.82rem; color: var(--text-secondary); }
      .lesson-editor-actions { display: flex; gap: 6px; }
    }

    .add-lesson-form { margin-top: 8px; display: flex; flex-direction: column; gap: 8px; }
    .checkbox-inline {
      display: flex; align-items: center; gap: 8px;
      font-size: 0.82rem; color: var(--text-secondary); cursor: pointer;
    }
    .add-lesson-btn { width: 100%; margin-top: 8px; }

    /* Thumbnail */
    .thumb-preview {
      aspect-ratio: 16/9; border-radius: var(--radius-sm); overflow: hidden;
      background: var(--obsidian-3); border: 1px solid var(--border);
      img { width: 100%; height: 100%; object-fit: cover; }
      .thumb-empty {
        width: 100%; height: 100%; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 8px;
        color: var(--gold-dim); opacity: 0.3; font-size: 1.5rem;
        p { font-size: 0.75rem; margin: 0; color: var(--text-muted); }
      }
    }

    .upload-progress { font-size: 0.78rem; color: var(--gold); text-align: center; margin-top: 8px; }
  `]
})
export class CourseFormComponent implements OnInit {
  form: FormGroup;
  isEdit = signal(false);
  courseId = signal('');
  saving = signal(false);
  saved = signal(false);
  error = signal('');
  modules = signal<any[]>([]);
  openModuleId = signal('');
  showAddModule = signal(false);
  showAddLesson = signal('');
  newModuleTitle = '';
  newLessonTitle = '';
  newLessonFree = false;
  thumbnailPreview = signal('');
  imageUploading = signal(false);

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService
  ) {
    this.form = this.fb.group({
      title:           ['', [Validators.required, Validators.maxLength(255)]],
      shortDescription: [''],
      description:     ['', Validators.required],
      price:           [0, [Validators.required, Validators.min(0)]],
      currency:        ['EUR'],
      level:           ['BEGINNER'],
      language:        ['fr'],
      durationHours:   [null],
      isPublished:     [false],
      isFeatured:      [false]
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.courseId.set(id);
      this.api.getCourse(id).subscribe({
        next: c => {
          this.form.patchValue(c);
          this.modules.set(c.modules ?? []);
          if (c.thumbnailUrl) this.thumbnailPreview.set(c.thumbnailUrl);
        }
      });
    }
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.error.set('');

    const data = this.form.value;

    const obs = this.isEdit()
      ? this.api.adminUpdateCourse(this.courseId(), data)
      : this.api.adminCreateCourse(data);

    obs.subscribe({
      next: (course: any) => {
        this.saving.set(false);
        this.saved.set(true);
        if (!this.isEdit()) {
          this.courseId.set(course.id);
          this.isEdit.set(true);
          this.router.navigate(['/admin/formations', course.id, 'modifier']);
        }
        setTimeout(() => this.saved.set(false), 3000);
      },
      error: err => {
        this.saving.set(false);
        this.error.set(err?.error?.message || 'Erreur lors de la sauvegarde');
      }
    });
  }

  toggleModuleOpen(id: string) {
    this.openModuleId.set(this.openModuleId() === id ? '' : id);
  }

  addModule() {
    if (!this.newModuleTitle.trim()) return;
    this.api.adminAddModule(this.courseId(), { title: this.newModuleTitle }).subscribe({
      next: mod => {
        this.modules.update(list => [...list, { ...mod, lessons: [] }]);
        this.newModuleTitle = '';
        this.showAddModule.set(false);
      }
    });
  }

  addLesson(moduleId: string) {
    if (!this.newLessonTitle.trim()) return;
    this.api.adminAddLesson(moduleId, { title: this.newLessonTitle, isFreePreview: this.newLessonFree }).subscribe({
      next: lesson => {
        this.modules.update(list => list.map(m =>
          m.id === moduleId ? { ...m, lessons: [...(m.lessons || []), lesson] } : m
        ));
        this.newLessonTitle = '';
        this.newLessonFree = false;
        this.showAddLesson.set('');
      }
    });
  }

  deleteLesson(lessonId: string) {
    if (!confirm('Supprimer cette leçon ?')) return;
    this.api.adminDeleteLesson(lessonId).subscribe({
      next: () => {
        this.modules.update(list => list.map(m => ({
          ...m,
          lessons: (m.lessons || []).filter((l: any) => l.id !== lessonId)
        })));
      }
    });
  }

  onImageSelect(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || !this.courseId()) return;

    const reader = new FileReader();
    reader.onload = e => this.thumbnailPreview.set(e.target?.result as string);
    reader.readAsDataURL(file);

    this.imageUploading.set(true);
    this.api.uploadImage(this.courseId(), file).subscribe({
      next: () => this.imageUploading.set(false),
      error: () => this.imageUploading.set(false)
    });
  }
}
