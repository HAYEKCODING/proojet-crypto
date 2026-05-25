import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-wrapper">
      <div class="page-header">
        <div class="container">
          <div class="label">Espace étudiant</div>
          <h1>Mon profil</h1>
        </div>
      </div>

      <div class="container page-body">
        <div class="profile-grid">
          <!-- Avatar card -->
          <div class="profile-sidebar">
            <div class="avatar-card">
              <div class="avatar-large">{{ initials() }}</div>
              <h3>{{ auth.currentUser()?.firstName }} {{ auth.currentUser()?.lastName }}</h3>
              <p>{{ auth.currentUser()?.email }}</p>
              <div class="role-badges">
                @for (role of auth.currentUser()?.roles; track role) {
                  <span class="badge badge-gold">{{ formatRole(role) }}</span>
                }
              </div>
            </div>

            <div class="info-card">
              <div class="info-row">
                <span class="info-label">Statut</span>
                <span class="badge badge-success">Actif</span>
              </div>
              <div class="info-row">
                <span class="info-label">Membre depuis</span>
                <span class="info-value">{{ auth.currentUser()?.createdAt | date:'MMM yyyy' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Email vérifié</span>
                <span [class]="auth.currentUser()?.isVerified ? 'badge badge-success' : 'badge badge-danger'">
                  {{ auth.currentUser()?.isVerified ? 'Oui' : 'Non' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Edit form -->
          <div class="profile-main">
            <div class="form-card">
              <div class="form-card-header">
                <h2>Informations personnelles</h2>
                <p>Mettez à jour vos informations de profil</p>
              </div>

              @if (saved()) {
                <div class="alert alert-success"><span>✓</span> Profil mis à jour avec succès</div>
              }

              <form [formGroup]="form" (ngSubmit)="submit()">
                <div class="form-row">
                  <div class="form-group">
                    <label>Prénom</label>
                    <input type="text" formControlName="firstName" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label>Nom</label>
                    <input type="text" formControlName="lastName" class="form-control" />
                  </div>
                </div>

                <div class="form-group">
                  <label>Email</label>
                  <input type="email" formControlName="email" class="form-control" [disabled]="true" />
                  <span class="form-hint">L'email ne peut pas être modifié.</span>
                </div>

                <div class="form-group">
                  <label>Bio (optionnel)</label>
                  <textarea formControlName="bio" class="form-control" placeholder="Parlez-nous de vous..." rows="4"></textarea>
                </div>

                <div class="form-actions">
                  <button type="submit" class="btn btn-primary" [disabled]="saving()">
                    <span>{{ saving() ? 'Sauvegarde...' : 'Sauvegarder' }}</span>
                  </button>
                </div>
              </form>
            </div>

            <div class="form-card danger-zone">
              <div class="form-card-header">
                <h2>Zone de danger</h2>
                <p>Actions irréversibles sur votre compte</p>
              </div>
              <div class="danger-action">
                <div>
                  <strong>Se déconnecter</strong>
                  <p>Terminer la session en cours</p>
                </div>
                <button class="btn btn-danger btn-sm" (click)="auth.logout()">Déconnexion</button>
              </div>
            </div>
          </div>
        </div>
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
        font-family: var(--font-mono); font-size: 0.7rem; letter-spacing: 0.18em;
        text-transform: uppercase; color: var(--gold);
        display: flex; align-items: center; gap: 8px; margin-bottom: 8px;
        &::before { content: ''; width: 20px; height: 1px; background: var(--gold); }
      }
      h1 { font-size: 2.2rem; }
    }

    .page-body { padding-top: 40px; padding-bottom: 80px; }

    .profile-grid {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 24px;
      align-items: start;
      @media (max-width: 768px) { grid-template-columns: 1fr; }
    }

    .profile-sidebar { display: flex; flex-direction: column; gap: 16px; }

    .avatar-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 28px 20px;
      text-align: center;

      .avatar-large {
        width: 80px; height: 80px;
        margin: 0 auto 16px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--gold-dim), var(--gold));
        color: var(--obsidian);
        font-family: var(--font-display);
        font-size: 2rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 0 4px rgba(201,168,76,0.1);
      }

      h3 { font-size: 1.1rem; margin-bottom: 4px; }
      p  { font-size: 0.82rem; color: var(--text-muted); margin-bottom: 12px; }
    }

    .role-badges { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }

    .info-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 4px 0;
    }

    .info-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-bottom: 1px solid rgba(255,255,255,0.03);
      &:last-child { border-bottom: none; }
    }

    .info-label {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .info-value { font-size: 0.85rem; color: var(--text-secondary); }

    .profile-main { display: flex; flex-direction: column; gap: 20px; }

    .form-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 28px;

      &.danger-zone { border-color: rgba(231,76,60,0.2); }
    }

    .form-card-header {
      margin-bottom: 24px;
      h2 { font-size: 1.2rem; margin-bottom: 4px; }
      p  { font-size: 0.85rem; color: var(--text-muted); }
    }

    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

    .form-hint { font-size: 0.75rem; color: var(--text-muted); margin-top: 4px; display: block; }

    .form-actions { display: flex; justify-content: flex-end; margin-top: 8px; }

    .alert {
      display: flex; align-items: center; gap: 8px;
      padding: 12px 14px; border-radius: var(--radius-sm);
      font-size: 0.875rem; margin-bottom: 20px;
      &.alert-success { background: rgba(46,204,113,0.1); border: 1px solid rgba(46,204,113,0.25); color: var(--success); }
    }

    .danger-action {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      strong { display: block; font-size: 0.9rem; color: var(--danger); margin-bottom: 4px; }
      p { font-size: 0.82rem; color: var(--text-muted); }
    }
  `]
})
export class ProfileComponent {
  form: FormGroup;
  saving = signal(false);
  saved = signal(false);

  constructor(public auth: AuthService, private fb: FormBuilder) {
    const u = auth.currentUser();
    this.form = this.fb.group({
      firstName: [u?.firstName || ''],
      lastName:  [u?.lastName  || ''],
      email:     [{ value: u?.email || '', disabled: true }],
      bio:       [u?.bio || '']
    });
  }

  initials(): string {
    const u = this.auth.currentUser();
    return u ? `${u.firstName[0]}${u.lastName[0]}`.toUpperCase() : '';
  }

  formatRole(role: string): string {
    return { ROLE_ADMIN: 'Admin', ROLE_STUDENT: 'Étudiant' }[role] ?? role;
  }

  submit() {
    this.saving.set(true);
    // TODO: appel PUT /api/users/me avec les données du formulaire
    setTimeout(() => {
      this.saving.set(false);
      this.saved.set(true);
      setTimeout(() => this.saved.set(false), 3000);
    }, 800);
  }
}
