import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="contact-wrapper">
      <!-- Header -->
      <div class="contact-header">
        <div class="container">
          <div class="label">Contact</div>
          <h1>Parlons de votre<br><em class="text-gold">projet de formation</em></h1>
          <p>Une question sur une formation ? Besoin d'un accompagnement personnalisé ? Je réponds sous 24h.</p>
        </div>
      </div>

      <div class="container contact-body">
        <div class="contact-grid">
          <!-- Info cards -->
          <div class="contact-info">
            <div class="info-card-contact">
              <span class="info-ic">✉️</span>
              <div>
                <strong>Email</strong>
                <span>cryptomonnaie7893&#64;gmail.com</span>
              </div>
            </div>
            <div class="info-card-contact">
              <span class="info-ic">☎️</span>
              <div>
                <strong>Téléphone</strong>
                <span>+225 0594426044</span>
              </div>
            </div>
            <div class="info-card-contact">
              <span class="info-ic">⏱️</span>
              <div>
                <strong>Délai de réponse</strong>
                <span>Sous 24 heures ouvrées</span>
              </div>
            </div>

            <div class="faq-section">
              <h3>Questions fréquentes</h3>
              @for (faq of faqs; track faq.q) {
                <div class="faq-item">
                  <button class="faq-question" (click)="toggleFaq(faq.q)">
                    <span>{{ faq.q }}</span>
                    <span class="faq-chevron" [class.open]="openFaq() === faq.q">▾</span>
                  </button>
                  @if (openFaq() === faq.q) {
                    <div class="faq-answer">{{ faq.a }}</div>
                  }
                </div>
              }
            </div>
          </div>

          <!-- Form -->
          <div class="contact-form-wrap">
            @if (sent()) {
              <div class="success-card">
                <div class="success-icon-lg">✓</div>
                <h2>Message envoyé !</h2>
                <p>Merci pour votre message. Je vous répondrai dans les 24 heures.</p>
                <a routerLink="/" class="btn btn-outline" style="margin-top: 20px;">Retour à l'accueil</a>
              </div>
            } @else {
              <div class="form-card">
                <h2>Envoyer un message</h2>
                <div class="gold-divider"></div>

                <form [formGroup]="form" (ngSubmit)="submit()">
                  <div class="form-row-2">
                    <div class="form-group">
                      <label>Prénom</label>
                      <input type="text" formControlName="firstName" class="form-control"
                        [class.error]="isInvalid('firstName')" placeholder="Jean" />
                    </div>
                    <div class="form-group">
                      <label>Nom</label>
                      <input type="text" formControlName="lastName" class="form-control"
                        [class.error]="isInvalid('lastName')" placeholder="Dupont" />
                    </div>
                  </div>

                  <div class="form-group">
                    <label>Email *</label>
                    <input type="email" formControlName="email" class="form-control"
                      [class.error]="isInvalid('email')" placeholder="votre@email.com" />
                    @if (isInvalid('email')) {
                      <span class="form-error">Email invalide</span>
                    }
                  </div>

                  <div class="form-group">
                    <label>Sujet</label>
                    <select formControlName="subject" class="form-control">
                      <option value="">Sélectionner un sujet</option>
                      <option value="formation">Question sur une formation</option>
                      <option value="technique">Problème technique</option>
                      
                      <option value="partenariat">Partenariat</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>

                  <div class="form-group">
                    <label>Message *</label>
                    <textarea formControlName="message" class="form-control" rows="6"
                      [class.error]="isInvalid('message')"
                      placeholder="Décrivez votre question ou votre demande..."></textarea>
                    @if (isInvalid('message')) {
                      <span class="form-error">Message requis (10 caractères minimum)</span>
                    }
                  </div>

                  <button type="submit" class="btn btn-primary btn-block btn-lg" [disabled]="sending()">
                    <span>{{ sending() ? 'Envoi en cours...' : 'Envoyer le message' }}</span>
                  </button>
                </form>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .contact-wrapper { padding-top: 72px; }

    .contact-header {
      background: var(--obsidian-2);
      border-bottom: 1px solid var(--border);
      padding: 72px 0 56px;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        background-image:
          linear-gradient(var(--border) 1px, transparent 1px),
          linear-gradient(90deg, var(--border) 1px, transparent 1px);
        background-size: 48px 48px;
        opacity: 0.2;
        mask-image: radial-gradient(ellipse 80% 100% at 20% 50%, black, transparent);
      }

      .label {
        font-family: var(--font-mono); font-size: 0.7rem; letter-spacing: 0.18em;
        text-transform: uppercase; color: var(--gold);
        display: flex; align-items: center; gap: 8px; margin-bottom: 16px;
        &::before { content: ''; width: 20px; height: 1px; background: var(--gold); }
      }

      h1 {
        font-size: clamp(2rem, 5vw, 3.5rem);
        line-height: 1.1;
        margin-bottom: 16px;
        position: relative;
      }

      p { font-size: 1rem; max-width: 520px; position: relative; }
    }

    .contact-body { padding-top: 64px; padding-bottom: 96px; }

    .contact-grid {
      display: grid;
      grid-template-columns: 1fr 1.5fr;
      gap: 48px;
      align-items: start;
      @media (max-width: 900px) { grid-template-columns: 1fr; }
    }

    .contact-info { display: flex; flex-direction: column; gap: 12px; }

    .info-card-contact {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 18px 20px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      transition: border-color var(--transition);

      &:hover { border-color: var(--border-strong); }

      .info-ic { font-size: 1.4rem; flex-shrink: 0; }

      strong { display: block; font-size: 0.85rem; color: var(--text-primary); margin-bottom: 2px; }
      span   { font-size: 0.82rem; color: var(--text-muted); }
    }

    .faq-section {
      margin-top: 8px;
      h3 {
        font-family: var(--font-mono);
        font-size: 0.7rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--gold);
        margin-bottom: 12px;
      }
    }

    .faq-item {
      border-bottom: 1px solid var(--border);
      &:last-child { border-bottom: none; }
    }

    .faq-question {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 4px;
      background: none;
      border: none;
      cursor: pointer;
      color: var(--text-secondary);
      font-family: var(--font-body);
      font-size: 0.875rem;
      text-align: left;
      gap: 12px;
      transition: color var(--transition);

      &:hover { color: var(--text-primary); }

      .faq-chevron {
        font-size: 0.8rem;
        color: var(--gold-dim);
        flex-shrink: 0;
        transition: transform var(--transition);
        &.open { transform: rotate(180deg); color: var(--gold); }
      }
    }

    .faq-answer {
      padding: 0 4px 14px;
      font-size: 0.85rem;
      color: var(--text-muted);
      line-height: 1.75;
      animation: fadeIn 0.15s ease;
    }

    @keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } }

    /* Form */
    .form-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 36px;
      h2 { font-size: 1.4rem; margin-bottom: 12px; }
      @media (max-width: 640px) { padding: 24px 20px; }
    }

    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      @media (max-width: 640px) { grid-template-columns: 1fr; }
    }

    .success-card {
      background: var(--surface);
      border: 1px solid rgba(46,204,113,0.2);
      border-radius: var(--radius-lg);
      padding: 64px 36px;
      text-align: center;

      .success-icon-lg {
        width: 64px; height: 64px;
        border-radius: 50%;
        background: rgba(46,204,113,0.12);
        border: 1px solid rgba(46,204,113,0.25);
        color: var(--success);
        font-size: 1.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 20px;
      }

      h2 { font-size: 1.8rem; margin-bottom: 12px; }
      p  { font-size: 0.95rem; max-width: 360px; margin: 0 auto; }
    }
  `]
})
export class ContactComponent {
  form: FormGroup;
  sending = signal(false);
  sent = signal(false);
  openFaq = signal('');

  faqs = [
    {
      q: 'Les formations sont-elles accessibles à vie ?',
      a: 'Oui, une fois achetée, vous avez un accès illimité à la formation, y compris toutes les futures mises à jour du contenu.'
    },
    {
      q: 'Quel niveau faut-il pour commencer ?',
      a: 'Nous proposons des formations pour tous les niveaux, du grand débutant à l\'avancé. Chaque formation indique clairement le niveau requis.'
    },
    {
      q: 'Y a-t-il une politique de remboursement ?',
      a: 'Oui, nous offrons un remboursement intégral dans les 7 jours suivant l\'achat si vous n\'êtes pas satisfait, sans justification requise.'
    },
    {
      q: 'Les vidéos sont-elles téléchargeables ?',
      a: 'Pour protéger le contenu, les vidéos ne sont pas téléchargeables mais sont accessibles en streaming HD depuis n\'importe quel appareil.'
    }
  ];

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      firstName: [''],
      lastName:  [''],
      email:     ['', [Validators.required, Validators.email]],
      subject:   [''],
      message:   ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  toggleFaq(q: string) {
    this.openFaq.set(this.openFaq() === q ? '' : q);
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.sending.set(true);
    // TODO : envoyer via un service email (Mailgun, EmailJS, etc.)
    setTimeout(() => {
      this.sending.set(false);
      this.sent.set(true);
    }, 1200);
  }
}
