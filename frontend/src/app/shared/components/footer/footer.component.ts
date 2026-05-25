import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a routerLink="/" class="logo">
              <span class="logo-icon">◈</span>
              <span class="logo-text">IPOTE-<em>TRILLION</em></span>
            </a>
            <p>Plateforme de formation crypto et bourse. IPOTE-TRILLION, votre référence pour apprendre et investir.</p>
            <div class="social-links">
              <a href="#" aria-label="YouTube">▶</a>
              <a href="#" aria-label="Telegram">✈</a>
              <a href="#" aria-label="Twitter">𝐏</a>
            </div>
            <div class="footer-contact">
              <p>Email : <a href="mailto:cryptomonnaie7893&#64;gmail.com">cryptomonnaie7893&#64;gmail.com</a></p>
              <p>Téléphone : <a href="tel:+2250594426044">+225 0594426044</a></p>
            </div>
          </div>

          <div class="footer-col">
            <h4>Formations</h4>
            <ul>
              <li><a routerLink="/formations">Toutes les formations</a></li>
              <li><a routerLink="/formations">Trading Crypto</a></li>
              <li><a routerLink="/formations">Analyse Technique</a></li>
              <li><a routerLink="/formations">DeFi & Web3</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>Accès</h4>
            <ul>
              <li><a routerLink="/login">Connexion</a></li>
              <li><a routerLink="/register">Créer un compte</a></li>
              <li><a routerLink="/student">Espace étudiant</a></li>
              <li><a routerLink="/contact">Contact</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>Informations</h4>
            <ul>
              <li><a href="#">Conditions d'utilisation</a></li>
              <li><a href="#">Politique de confidentialité</a></li>
              <li><a href="#">Mentions légales</a></li>
              <li><a href="#">Remboursements</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <div class="gold-divider" style="margin: 0;"></div>
          <div class="footer-bottom-inner">
            <p>© {{ year }} IPOTE-TRILLION. Tous droits réservés.</p>
            <p class="disclaimer">Le trading comporte des risques. Les formations ne constituent pas des conseils financiers.</p>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: var(--obsidian-2);
      border-top: 1px solid var(--border);
      padding: 72px 0 0;
      margin-top: 96px;
    }

    .footer-grid {
      display: grid;
      grid-template-columns: 1.5fr repeat(3, 1fr);
      gap: 48px;
      margin-bottom: 56px;

      @media (max-width: 1024px) { grid-template-columns: 1fr 1fr; }
      @media (max-width: 640px)  { grid-template-columns: 1fr; }
    }

    .footer-brand {
      .logo {
        display: flex;
        align-items: center;
        gap: 8px;
        text-decoration: none;
        margin-bottom: 16px;

        .logo-icon { font-size: 1.4rem; color: var(--gold); }
        .logo-text {
          font-family: var(--font-display);
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--text-primary);
          em { font-style: normal; color: var(--gold); }
        }
      }

      p { font-size: 0.875rem; line-height: 1.7; max-width: 280px; margin-bottom: 24px; }
    }

    .social-links {
      display: flex;
      gap: 12px;

      a {
        width: 36px; height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--obsidian-3);
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        color: var(--text-secondary);
        font-size: 0.85rem;
        transition: all var(--transition);

        &:hover {
          border-color: var(--gold-dim);
          color: var(--gold);
          background: rgba(201,168,76,0.08);
        }
      }
    }

    .footer-contact {
      margin-top: 16px;

      p {
        margin: 0 0 8px;
        font-size: 0.86rem;
        color: var(--text-secondary);
      }

      a {
        color: var(--text-primary);
        text-decoration: none;

        &:hover { color: var(--gold); }
      }
    }

    .footer-col {
      h4 {
        font-family: var(--font-mono);
        font-size: 0.7rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--gold);
        margin-bottom: 20px;
        font-weight: 500;
      }

      ul { list-style: none; display: flex; flex-direction: column; gap: 10px; }

      a {
        font-size: 0.875rem;
        color: var(--text-secondary);
        text-decoration: none;
        transition: color var(--transition);
        &:hover { color: var(--text-primary); }
      }
    }

    .footer-bottom {
      border-top: 1px solid var(--border);
      padding: 24px 0;

      .footer-bottom-inner {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
        margin-top: 16px;
      }

      p { font-size: 0.8rem; }

      .disclaimer {
        font-size: 0.72rem;
        color: var(--text-muted);
        max-width: 460px;
        text-align: right;

        @media (max-width: 640px) { text-align: left; }
      }
    }
  `]
})
export class FooterComponent {
  year = new Date().getFullYear();
}
