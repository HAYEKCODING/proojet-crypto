import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { CourseCardComponent } from '../../../shared/components/course-card/course-card.component';
import { Course } from '../../../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CourseCardComponent],
  template: `
    <!-- Hero -->
    <section class="hero">
      <div class="hero-bg">
        <div class="hero-grid"></div>
        <div class="hero-glow"></div>
      </div>
      <div class="container hero-content">
        <div class="hero-label">
          <span class="pulse-dot"></span>
          Formations en direct — Crypto & Bourse
        </div>
        <h1 class="hero-title">
          Maîtrisez les<br>
          <em class="gold-text">marchés financiers</em><br>
          à votre rythme
        </h1>
        <p class="hero-sub">
          Des formations structurées par un trader professionnel. Analyse technique,
          trading crypto, DeFi — apprenez ce qui fonctionne vraiment.
        </p>
        <div class="hero-actions">
          <a routerLink="/formations" class="btn btn-primary btn-lg">
            <span>Explorer les formations</span>
          </a>
          <a routerLink="/contact" class="btn btn-outline btn-lg">Parler au formateur</a>
        </div>
        <div class="hero-stats">
          <div class="stat">
            <strong>500+</strong>
            <span>Étudiants formés</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat">
            <strong>12</strong>
            <span>Formations disponibles</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat">
            <strong>98%</strong>
            <span>Taux de satisfaction</span>
          </div>
        </div>
      </div>
      <div class="hero-ticker">
        <div class="ticker-track">
          <span>BTC/USDT +2.4%</span>
          <span class="sep">◈</span>
          <span>ETH/USDT +1.8%</span>
          <span class="sep">◈</span>
          <span>SOL/USDT +4.2%</span>
          <span class="sep">◈</span>
          <span>BNB/USDT -0.6%</span>
          <span class="sep">◈</span>
          <span>CAC 40 +0.9%</span>
          <span class="sep">◈</span>
          <span>S&P 500 +1.1%</span>
          <span class="sep">◈</span>
          <span>BTC/USDT +2.4%</span>
          <span class="sep">◈</span>
          <span>ETH/USDT +1.8%</span>
          <span class="sep">◈</span>
          <span>SOL/USDT +4.2%</span>
          <span class="sep">◈</span>
        </div>
      </div>
    </section>

    <!-- Photo gallery -->
    <section class="section gallery-section">
      <div class="container">
        <div class="section-header">
          <div class="label">Visuels IPOTE-TRILLION</div>
          <h2>Une page d’accueil pensée pour guider votre apprentissage</h2>
        </div>
        <div class="gallery-grid">
          <article class="gallery-card">
            <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80" alt="Graphiques financiers et tableau de bord" />
            <div class="gallery-content">
              <h3>Analyse & stratégie</h3>
              <p>Une vue claire sur les marchés pour mieux comprendre les signaux et construire vos routines.</p>
            </div>
          </article>
          <article class="gallery-card">
            <img src="https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80" alt="Formation en ligne sur ordinateur" />
            <div class="gallery-content">
              <h3>Formation pratique</h3>
              <p>Des contenus vidéo et des supports pédagogiques pensés pour progresser à votre rythme.</p>
            </div>
          </article>
          <article class="gallery-card">
            <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80" alt="Économie, finance et dashboard" />
            <div class="gallery-content">
              <h3>Suivi de progression</h3>
              <p>Un parcours simple et structuré pour suivre chaque étape de votre montée en compétences.</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="section features-section">
      <div class="container">
        <div class="section-header text-center">
          <div class="label">Pourquoi IPOTE-TRILLION</div>
          <h2>Une approche différente<br>de l'apprentissage</h2>
        </div>
        <div class="features-grid">
          @for (f of features; track f.title) {
            <div class="feature-card">
              <div class="feature-icon">{{ f.icon }}</div>
              <h3>{{ f.title }}</h3>
              <p>{{ f.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Instructor -->
    <section class="section instructor-section">
      <div class="container">
        <div class="instructor-inner">
          <div class="instructor-visual">
            <div class="instructor-frame">
              <div class="frame-corner tl"></div>
              <div class="frame-corner tr"></div>
              <div class="frame-corner bl"></div>
              <div class="frame-corner br"></div>
              <div class="instructor-avatar">
                <span>K</span>
              </div>
            </div>
          </div>
          <div class="instructor-content">
            <div class="label">Le formateur</div>
            <h2>Ipote Christobel</h2>
            <div class="gold-divider"></div>
            <p>Trader indépendant depuis 2022, spécialisé en analyse technique et trading algorithmique. J'ai formé plus de 100 étudiants à travers mes formations.</p>
            <p>Mon approche : des stratégies concrètes, testées sur les marchés réels, sans bullshit.</p>
            <div class="instructor-badges">
              <span class="badge badge-gold">3 ans d'expérience</span>
              <span class="badge badge-gold">Crypto & Bourse</span>
              <span class="badge badge-gold">100+ étudiants</span>
            </div>
            <a routerLink="/contact" class="btn btn-outline" style="margin-top: 24px;">
              Contacter le formateur
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Courses -->
    @if (featuredCourses().length > 0) {
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div class="label">Formations phares</div>
            <h2>Commencez votre parcours</h2>
          </div>
          <div class="grid-3">
            @for (course of featuredCourses(); track course.id) {
              <app-course-card [course]="course" />
            }
          </div>
          <div class="text-center" style="margin-top: 48px;">
            <a routerLink="/formations" class="btn btn-outline btn-lg">
              Voir toutes les formations
            </a>
          </div>
        </div>
      </section>
    }

    <!-- CTA Banner -->
    <section class="cta-banner">
      <div class="container">
        <div class="cta-inner">
          <div class="cta-content">
            <h2>Prêt à commencer ?</h2>
            <p>Rejoignez des centaines d'étudiants qui progressent chaque jour.</p>
          </div>
          <div class="cta-actions">
            <a routerLink="/register" class="btn btn-primary btn-lg"><span>Créer mon compte</span></a>
            <a routerLink="/formations" class="btn btn-ghost btn-lg">Explorer →</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    /* ── HERO ─────────────────────────────────────────────────────── */
    .hero {
      position: relative;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      overflow: hidden;
      padding-top: 72px;
    }

    .hero-bg {
      position: absolute;
      inset: 0;
      .hero-grid {
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(var(--border) 1px, transparent 1px),
          linear-gradient(90deg, var(--border) 1px, transparent 1px);
        background-size: 60px 60px;
        opacity: 0.4;
        mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 0%, transparent 100%);
      }
      .hero-glow {
        position: absolute;
        top: 20%;
        left: 50%;
        transform: translateX(-50%);
        width: 800px;
        height: 400px;
        background: radial-gradient(ellipse, rgba(201,168,76,0.08) 0%, transparent 70%);
        pointer-events: none;
      }
    }

    .hero-content {
      position: relative;
      text-align: center;
      padding: 80px 24px 60px;
      z-index: 1;
    }

    .hero-label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--gold);
      background: rgba(201,168,76,0.08);
      border: 1px solid var(--border-strong);
      padding: 8px 16px;
      border-radius: 100px;
      margin-bottom: 28px;
    }

    .pulse-dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: var(--gold);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(201,168,76,0.4); }
      50% { box-shadow: 0 0 0 4px rgba(201,168,76,0); }
    }

    .hero-title {
      font-size: clamp(2.8rem, 7vw, 5.5rem);
      line-height: 1.05;
      letter-spacing: -0.02em;
      margin-bottom: 24px;

      .gold-text {
        font-style: normal;
        background: linear-gradient(135deg, var(--gold-light), var(--gold), var(--gold-dim));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
    }

    .hero-sub {
      font-size: 1.1rem;
      max-width: 560px;
      margin: 0 auto 36px;
      color: var(--text-secondary);
      line-height: 1.75;
    }

    .hero-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
      margin-bottom: 56px;
    }

    .hero-stats {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 32px;
      flex-wrap: wrap;

      .stat {
        text-align: center;
        strong {
          display: block;
          font-family: var(--font-display);
          font-size: 1.8rem;
          color: var(--gold);
          line-height: 1;
        }
        span { font-size: 0.8rem; color: var(--text-muted); }
      }

      .stat-divider {
        width: 1px;
        height: 36px;
        background: var(--border);
      }
    }

    .hero-ticker {
      width: 100%;
      overflow: hidden;
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      background: var(--obsidian-2);
      padding: 10px 0;

      .ticker-track {
        display: flex;
        gap: 32px;
        animation: ticker 30s linear infinite;
        width: max-content;
        white-space: nowrap;
        font-family: var(--font-mono);
        font-size: 0.78rem;
        color: var(--text-muted);

        span { padding: 0 4px; }
        .sep { color: var(--gold-dim); }
      }
    }

    @keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }

    /* ── GALLERY ───────────────────────────────────────────────────── */
    .gallery-section {
      background: linear-gradient(180deg, transparent 0%, var(--obsidian-2) 100%);
    }

    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;

      @media (max-width: 1024px) { grid-template-columns: 1fr; }
    }

    .gallery-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.24);

      img {
        width: 100%;
        height: 220px;
        object-fit: cover;
        display: block;
      }
    }

    .gallery-content {
      padding: 20px 20px 24px;

      h3 {
        font-family: var(--font-display);
        font-size: 1.15rem;
        margin-bottom: 8px;
      }

      p {
        margin: 0;
        color: var(--text-secondary);
        line-height: 1.7;
        font-size: 0.92rem;
      }
    }

    /* ── FEATURES ─────────────────────────────────────────────────── */
    .features-section { background: var(--obsidian-2); }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 2px;
      background: var(--border);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;

      @media (max-width: 1024px) { grid-template-columns: repeat(2, 1fr); }
      @media (max-width: 640px)  { grid-template-columns: 1fr; }
    }

    .feature-card {
      background: var(--surface);
      padding: 36px 28px;
      transition: all var(--transition);

      &:hover { background: var(--obsidian-3); .feature-icon { transform: scale(1.1); } }

      .feature-icon {
        font-size: 2rem;
        margin-bottom: 16px;
        display: block;
        transition: transform var(--transition);
      }

      h3 {
        font-family: var(--font-display);
        font-size: 1.2rem;
        margin-bottom: 8px;
      }

      p { font-size: 0.875rem; }
    }

    /* ── INSTRUCTOR ───────────────────────────────────────────────── */
    .instructor-inner {
      display: grid;
      grid-template-columns: 1fr 1.5fr;
      gap: 80px;
      align-items: center;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
        gap: 48px;
        .instructor-visual { order: -1; text-align: center; }
      }
    }

    .instructor-visual { display: flex; justify-content: center; }

    .instructor-frame {
      position: relative;
      width: 280px;
      height: 280px;

      .frame-corner {
        position: absolute;
        width: 20px; height: 20px;
        border-color: var(--gold);
        border-style: solid;

        &.tl { top: -6px; left: -6px; border-width: 2px 0 0 2px; }
        &.tr { top: -6px; right: -6px; border-width: 2px 2px 0 0; }
        &.bl { bottom: -6px; left: -6px; border-width: 0 0 2px 2px; }
        &.br { bottom: -6px; right: -6px; border-width: 0 2px 2px 0; }
      }
    }

    .instructor-avatar {
      width: 100%;
      height: 100%;
      border-radius: var(--radius);
      background: linear-gradient(135deg, var(--obsidian-3), var(--obsidian-4));
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-display);
      font-size: 6rem;
      color: var(--gold-dim);
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(135deg, rgba(201,168,76,0.05), transparent);
      }
    }

    .instructor-content {
      .label {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-family: var(--font-mono);
        font-size: 0.72rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--gold);
        margin-bottom: 12px;
        &::before { content: ''; width: 20px; height: 1px; background: var(--gold); }
      }

      h2 { margin-bottom: 16px; }
      p { margin-bottom: 16px; font-size: 0.95rem; line-height: 1.8; }
    }

    .instructor-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }

    /* ── CTA BANNER ────────────────────────────────────────────────── */
    .cta-banner {
      background: linear-gradient(135deg, var(--obsidian-2), var(--obsidian-3));
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      padding: 64px 0;
      margin-top: 0;
    }

    .cta-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 32px;
      flex-wrap: wrap;

      h2 { font-size: 2rem; margin-bottom: 8px; }
      p  { font-size: 1rem; color: var(--text-secondary); }
    }

    .cta-actions { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
  `]
})
export class HomeComponent implements OnInit {
  featuredCourses = signal<Course[]>([]);

  features = [
    { icon: '📈', title: 'Stratégies réelles', desc: 'Des méthodes appliquées sur des marchés réels, pas des théories abstraites.' },
    { icon: '🎥', title: 'Vidéos HD', desc: 'Accès illimité aux vidéos, regardez à votre rythme, autant de fois que nécessaire.' },
    { icon: '📄', title: 'Ressources PDF', desc: 'Fiches de révision, plans de trading, templates téléchargeables inclus.' },
    { icon: '🏆', title: 'Suivi de progression', desc: 'Tableaux de bord pour suivre votre avancement module par module.' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getFeaturedCourses().subscribe({
      next: courses => this.featuredCourses.set(courses),
      error: () => {}
    });
  }
}
