import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

function passwordMatch(control: AbstractControl) {
  const pw = control.get('password');
  const confirm = control.get('confirmPassword');
  if (pw && confirm && pw.value !== confirm.value) {
    confirm.setErrors({ mismatch: true });
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-bg">
        <div class="auth-grid"></div>
        <div class="auth-glow"></div>
      </div>

      <div class="auth-container">
        <div class="auth-brand">
          <a routerLink="/" class="auth-logo">
            <span class="logo-icon">◈</span>
            <span class="logo-text">IPOTE-<em>TRILLION</em></span>
          </a>
        </div>

        <div class="auth-card">
          <div class="auth-header">
            <h1>Créer un compte</h1>
            <p>Rejoignez la communauté IPOTE-TRILLION</p>
          </div>

          @if (error()) {
            <div class="alert alert-error"><span>⚠</span> {{ error() }}</div>
          }
          @if (success()) {
            <div class="alert alert-success"><span>✓</span> Compte créé ! Redirection...</div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="name-row">
              <div class="form-group">
                <label>Prénom</label>
                <input type="text" formControlName="firstName" class="form-control"
                  [class.error]="isInvalid('firstName')" placeholder="Jean" autocomplete="given-name" />
                @if (isInvalid('firstName')) {
                  <span class="form-error">Prénom requis</span>
                }
              </div>
              <div class="form-group">
                <label>Nom</label>
                <input type="text" formControlName="lastName" class="form-control"
                  [class.error]="isInvalid('lastName')" placeholder="Dupont" autocomplete="family-name" />
                @if (isInvalid('lastName')) {
                  <span class="form-error">Nom requis</span>
                }
              </div>
            </div>

            <div class="form-group">
              <label>Email</label>
              <input type="email" formControlName="email" class="form-control"
                [class.error]="isInvalid('email')" placeholder="votre@email.com" autocomplete="email" />
              @if (isInvalid('email')) {
                <span class="form-error">Email invalide</span>
              }
            </div>

            <div class="form-group">
              <label>Mot de passe</label>
              <input type="password" formControlName="password" class="form-control"
                [class.error]="isInvalid('password')" placeholder="Minimum 8 caractères" autocomplete="new-password" />
              @if (isInvalid('password')) {
                <span class="form-error">Au moins 8 caractères, une majuscule, une minuscule et un chiffre</span>
              }
              <!-- Password strength -->
              @if (form.get('password')?.value) {
                <div class="pw-strength">
                  <div class="strength-bar">
                    <div class="strength-fill" [style.width.%]="strengthPercent()" [class]="strengthClass()"></div>
                  </div>
                  <span class="strength-label" [class]="strengthClass()">{{ strengthLabel() }}</span>
                </div>
              }
            </div>

            <div class="form-group">
              <label>Confirmer le mot de passe</label>
              <input type="password" formControlName="confirmPassword" class="form-control"
                [class.error]="isInvalid('confirmPassword')" placeholder="••••••••" autocomplete="new-password" />
              @if (isInvalid('confirmPassword')) {
                <span class="form-error">Les mots de passe ne correspondent pas</span>
              }
            </div>

            <div class="terms-row">
              <label class="checkbox-label">
                <input type="checkbox" formControlName="terms" />
                <span class="checkmark"></span>
                <span>J'accepte les <a href="#" class="text-gold">conditions d'utilisation</a></span>
              </label>
              @if (form.get('terms')?.touched && !form.get('terms')?.value) {
                <span class="form-error">Vous devez accepter les conditions</span>
              }
            </div>

            <button type="submit" class="btn btn-primary btn-block btn-lg" [disabled]="loading()">
              <span>{{ loading() ? 'Création du compte...' : 'Créer mon compte' }}</span>
            </button>
          </form>

          <div class="auth-footer">
            <p>Déjà un compte ? <a routerLink="/login">Se connecter</a></p>
          </div>
        </div>

        <div class="auth-back">
          <a routerLink="/">← Retour à l'accueil</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      padding: 24px;
    }

    .auth-bg {
      position: fixed;
      inset: 0;
      pointer-events: none;
      .auth-grid {
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(var(--border) 1px, transparent 1px),
          linear-gradient(90deg, var(--border) 1px, transparent 1px);
        background-size: 48px 48px;
        opacity: 0.3;
        mask-image: radial-gradient(ellipse 70% 70% at 50% 50%, black, transparent);
      }
      .auth-glow {
        position: absolute;
        top: 30%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 600px;
        height: 400px;
        background: radial-gradient(ellipse, rgba(201,168,76,0.07), transparent 70%);
      }
    }

    .auth-container {
      position: relative;
      width: 100%;
      max-width: 480px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
      padding: 40px 0;
    }

    .auth-brand .auth-logo {
      display: flex; align-items: center; gap: 10px; text-decoration: none;
      .logo-icon { font-size: 1.6rem; color: var(--gold); }
      .logo-text {
        font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; color: var(--text-primary);
        em { font-style: normal; color: var(--gold); }
      }
    }

    .auth-card {
      width: 100%;
      background: var(--obsidian-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 40px 36px;
      box-shadow: var(--shadow-float);
      @media (max-width: 480px) { padding: 28px 20px; }
    }

    .auth-header { text-align: center; margin-bottom: 28px;
      h1 { font-size: 1.8rem; margin-bottom: 6px; }
      p  { font-size: 0.875rem; }
    }

    .alert {
      display: flex; align-items: center; gap: 8px;
      padding: 12px 14px; border-radius: var(--radius-sm);
      font-size: 0.875rem; margin-bottom: 20px;
      &.alert-error  { background: rgba(231,76,60,0.1); border: 1px solid rgba(231,76,60,0.25); color: var(--danger); }
      &.alert-success { background: rgba(46,204,113,0.1); border: 1px solid rgba(46,204,113,0.25); color: var(--success); }
    }

    .name-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

    .pw-strength {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 6px;

      .strength-bar {
        flex: 1;
        height: 3px;
        background: var(--obsidian-5);
        border-radius: 2px;
        overflow: hidden;
      }

      .strength-fill {
        height: 100%;
        border-radius: 2px;
        transition: width 0.3s ease, background-color 0.3s;
        &.weak   { background: var(--danger); }
        &.medium { background: var(--warning); }
        &.strong { background: var(--success); }
      }

      .strength-label {
        font-size: 0.72rem; font-weight: 500; white-space: nowrap;
        &.weak   { color: var(--danger); }
        &.medium { color: var(--warning); }
        &.strong { color: var(--success); }
      }
    }

    .terms-row {
      margin-bottom: 20px;

      .checkbox-label {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        cursor: pointer;
        font-size: 0.875rem;
        color: var(--text-secondary);
        text-transform: none;
        letter-spacing: 0;
        font-weight: 400;

        input[type=checkbox] { display: none; }

        .checkmark {
          width: 18px; height: 18px;
          border: 1px solid var(--border-strong);
          border-radius: 4px;
          flex-shrink: 0;
          margin-top: 1px;
          transition: all var(--transition);
          position: relative;
        }

        input:checked + .checkmark {
          background: var(--gold);
          border-color: var(--gold);
          &::after {
            content: '✓';
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.65rem;
            color: var(--obsidian);
            font-weight: 700;
          }
        }
      }
    }

    .auth-footer { margin-top: 24px; text-align: center; font-size: 0.875rem; color: var(--text-muted);
      a { color: var(--gold); font-weight: 500; }
    }
    .auth-back a { font-size: 0.8rem; color: var(--text-muted); text-decoration: none; &:hover { color: var(--text-secondary); } }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = signal(false);
  error = signal('');
  success = signal(false);

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      firstName:       ['', [Validators.required, Validators.maxLength(100)]],
      lastName:        ['', [Validators.required, Validators.maxLength(100)]],
      email:           ['', [Validators.required, Validators.email]],
      password:        ['', [Validators.required, Validators.minLength(8),
                             Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)]],
      confirmPassword: ['', Validators.required],
      terms:           [false]
    }, { validators: passwordMatch });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  strengthPercent(): number {
    const pw: string = this.form.get('password')?.value ?? '';
    if (pw.length < 6) return 25;
    if (pw.length < 10 || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return 55;
    return 100;
  }

  strengthClass(): string {
    const p = this.strengthPercent();
    return p < 40 ? 'weak' : p < 80 ? 'medium' : 'strong';
  }

  strengthLabel(): string {
    const labels: Record<string, string> = {
      weak: 'Faible',
      medium: 'Moyen',
      strong: 'Fort'
    };
    return labels[this.strengthClass()] || 'Faible';
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (!this.form.get('terms')?.value) { this.form.get('terms')?.markAsTouched(); return; }

    this.loading.set(true);
    this.error.set('');
    const { firstName, lastName, email, password } = this.form.value;

    this.auth.register({ firstName, lastName, email, password }).subscribe({
      next: () => {
        this.success.set(true);
        this.loading.set(false);
        setTimeout(() => this.router.navigate(['/student']), 1200);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Erreur lors de la création du compte');
      }
    });
  }
}
