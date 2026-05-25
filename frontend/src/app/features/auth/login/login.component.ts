import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-bg">
        <div class="auth-grid"></div>
        <div class="auth-glow"></div>
      </div>

      <div class="auth-container">
        <!-- Branding -->
        <div class="auth-brand">
          <a routerLink="/" class="auth-logo">
            <span class="logo-icon">◈</span>
            <span class="logo-text">IPOTE-<em>TRILLION</em></span>
          </a>
        </div>

        <div class="auth-card">
          <div class="auth-header">
            <h1>Connexion</h1>
            <p>Accédez à votre espace de formation</p>
          </div>

          @if (error()) {
            <div class="alert alert-error">
              <span>⚠</span> {{ error() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="form-group">
              <label>Email</label>
              <input
                type="email"
                formControlName="email"
                class="form-control"
                [class.error]="isInvalid('email')"
                placeholder="votre@email.com"
                autocomplete="email" />
              @if (isInvalid('email')) {
                <span class="form-error">Email invalide</span>
              }
            </div>

            <div class="form-group">
              <label>
                Mot de passe
                <a href="#" class="forgot-link">Oublié ?</a>
              </label>
              <div class="input-password">
                <input
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  class="form-control"
                  [class.error]="isInvalid('password')"
                  placeholder="••••••••"
                  autocomplete="current-password" />
                <button type="button" class="toggle-pw" (click)="toggleShowPassword()">
                  {{ showPassword() ? '🙈' : '👁️' }}
                </button>
              </div>
              @if (isInvalid('password')) {
                <span class="form-error">Mot de passe requis</span>
              }
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-block btn-lg"
              [disabled]="loading()">
              <span>{{ loading() ? 'Connexion...' : 'Se connecter' }}</span>
            </button>
          </form>

          <div class="auth-footer">
            <p>Pas encore de compte ? <a routerLink="/register">Créer un compte</a></p>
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
      max-width: 440px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }

    .auth-brand {
      .auth-logo {
        display: flex;
        align-items: center;
        gap: 10px;
        text-decoration: none;

        .logo-icon { font-size: 1.6rem; color: var(--gold); }
        .logo-text {
          font-family: var(--font-display);
          font-size: 1.4rem;
          font-weight: 700;
          color: var(--text-primary);
          em { font-style: normal; color: var(--gold); }
        }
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

    .auth-header {
      text-align: center;
      margin-bottom: 32px;

      h1 {
        font-size: 1.8rem;
        margin-bottom: 6px;
      }
      p { font-size: 0.875rem; }
    }

    .alert {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.875rem;
      margin-bottom: 20px;

      &.alert-error {
        background: rgba(231,76,60,0.1);
        border: 1px solid rgba(231,76,60,0.25);
        color: var(--danger);
      }
    }

    .form-group label {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .forgot-link {
      font-size: 0.78rem;
      font-weight: 400;
      color: var(--gold-dim);
      text-transform: none;
      letter-spacing: 0;

      &:hover { color: var(--gold); }
    }

    .input-password {
      position: relative;

      .form-control { padding-right: 48px; }

      .toggle-pw {
        position: absolute;
        right: 14px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        cursor: pointer;
        font-size: 1rem;
        line-height: 1;
        color: var(--text-muted);
        transition: color var(--transition);
        &:hover { color: var(--text-primary); }
      }
    }

    .auth-footer {
      margin-top: 24px;
      text-align: center;
      font-size: 0.875rem;
      color: var(--text-muted);

      a { color: var(--gold); font-weight: 500; }
    }

    .auth-back {
      a {
        font-size: 0.8rem;
        color: var(--text-muted);
        text-decoration: none;
        &:hover { color: var(--text-secondary); }
      }
    }

    /* Gold border animate on focus-within */
    .auth-card:focus-within {
      border-color: rgba(201,168,76,0.25);
    }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = signal(false);
  error = signal('');
  showPassword = signal(false);
  private returnUrl = '/student';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/student';
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.error.set('');

    const { email, password } = this.form.value;
    this.auth.login(email, password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl(this.auth.isAdmin() ? '/admin' : this.returnUrl);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Email ou mot de passe incorrect');
      }
    });
  }

  toggleShowPassword() {
    this.showPassword.update(v => !v);
  }
}
