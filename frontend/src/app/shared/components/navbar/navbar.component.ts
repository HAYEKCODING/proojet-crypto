import { Component, HostListener, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar" [class.scrolled]="scrolled()">
      <div class="container nav-inner">

        <!-- Logo -->
        <a routerLink="/" class="logo">
          <span class="logo-icon">◈</span>
          <span class="logo-text">IPOTE-<em>TRILLION</em></span>
        </a>

        <!-- Desktop Nav -->
        <ul class="nav-links" [class.open]="menuOpen()">
          <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Accueil</a></li>
          <li><a routerLink="/formations" routerLinkActive="active">Formations</a></li>
          <li><a routerLink="/contact" routerLinkActive="active">Contact</a></li>
          @if (auth.isAuthenticated()) {
            <li class="divider-v"></li>
            @if (auth.isAdmin()) {
              <li><a routerLink="/admin" routerLinkActive="active" class="admin-link">
                <span class="admin-dot"></span>Admin
              </a></li>
            } @else {
              <li><a routerLink="/student" routerLinkActive="active">Mon espace</a></li>
            }
            <li class="user-menu">
              <button class="user-btn" (click)="toggleUserMenu()">
                <span class="avatar">{{ initials() }}</span>
                <span class="chevron" [class.up]="userMenuOpen()">▾</span>
              </button>
              @if (userMenuOpen()) {
                <div class="dropdown">
                  <div class="dropdown-user">
                    <strong>{{ auth.currentUser()?.firstName }} {{ auth.currentUser()?.lastName }}</strong>
                    <small>{{ auth.currentUser()?.email }}</small>
                  </div>
                  <div class="dropdown-divider"></div>
                  <a routerLink="/student/profil" class="dropdown-item" (click)="userMenuOpen.set(false)">
                    Mon profil
                  </a>
                  <a routerLink="/student/mes-formations" class="dropdown-item" (click)="userMenuOpen.set(false)">
                    Mes formations
                  </a>
                  <div class="dropdown-divider"></div>
                  <button class="dropdown-item danger" (click)="logout()">Déconnexion</button>
                </div>
              }
            </li>
          } @else {
            <li><a routerLink="/login" class="btn btn-outline btn-sm">Connexion</a></li>
            <li><a routerLink="/register" class="btn btn-primary btn-sm"><span>Commencer</span></a></li>
          }
        </ul>

        <!-- Burger -->
        <button class="burger" (click)="toggleMenu()" [class.active]="menuOpen()">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 1000;
      height: 72px;
      transition: all 0.3s ease;
      background: transparent;

      &.scrolled {
        background: rgba(10, 10, 10, 0.92);
        backdrop-filter: blur(20px);
        border-bottom: 1px solid var(--border);
        box-shadow: 0 4px 24px rgba(0,0,0,0.4);
      }
    }

    .nav-inner {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;

      .logo-icon {
        font-size: 1.6rem;
        color: var(--gold);
        line-height: 1;
        filter: drop-shadow(0 0 8px rgba(201,168,76,0.4));
      }

      .logo-text {
        font-family: var(--font-display);
        font-size: 1.35rem;
        font-weight: 700;
        color: var(--text-primary);
        letter-spacing: -0.01em;
        em {
          font-style: normal;
          color: var(--gold);
        }
      }
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 4px;
      list-style: none;

      a:not(.btn) {
        padding: 8px 14px;
        font-size: 0.875rem;
        font-weight: 400;
        color: var(--text-secondary);
        border-radius: var(--radius-sm);
        transition: all var(--transition);
        text-decoration: none;

        &:hover, &.active {
          color: var(--text-primary);
          background: rgba(255,255,255,0.05);
        }

        &.active { color: var(--gold); }
      }
    }

    .divider-v {
      width: 1px;
      height: 20px;
      background: var(--border);
      margin: 0 8px;
    }

    .admin-link {
      display: flex !important;
      align-items: center;
      gap: 6px;
    }
    .admin-dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: var(--gold);
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(201,168,76,0.4); }
      50% { opacity: 0.8; box-shadow: 0 0 0 4px rgba(201,168,76,0); }
    }

    .user-menu { position: relative; }

    .user-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px 6px 6px;
      background: var(--obsidian-3);
      border: 1px solid var(--border);
      border-radius: 100px;
      cursor: pointer;
      transition: all var(--transition);
      color: var(--text-secondary);
      font-size: 0.85rem;

      &:hover {
        border-color: var(--gold-dim);
        color: var(--text-primary);
      }
    }

    .avatar {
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

    .chevron { font-size: 0.7rem; transition: transform var(--transition); &.up { transform: rotate(180deg); } }

    .dropdown {
      position: absolute;
      top: calc(100% + 10px);
      right: 0;
      min-width: 220px;
      background: var(--obsidian-2);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 8px;
      box-shadow: var(--shadow-float);
      animation: dropIn 0.15s ease;
    }

    @keyframes dropIn {
      from { opacity: 0; transform: translateY(-6px); }
    }

    .dropdown-user {
      padding: 8px 12px 12px;
      strong { display: block; font-size: 0.9rem; color: var(--text-primary); margin-bottom: 2px; }
      small  { font-size: 0.75rem; color: var(--text-muted); }
    }

    .dropdown-divider { height: 1px; background: var(--border); margin: 4px 0; }

    .dropdown-item {
      display: block;
      width: 100%;
      padding: 10px 12px;
      font-size: 0.875rem;
      color: var(--text-secondary);
      border-radius: var(--radius-sm);
      cursor: pointer;
      background: none;
      border: none;
      text-align: left;
      text-decoration: none;
      transition: all var(--transition);
      font-family: var(--font-body);

      &:hover { background: var(--obsidian-4); color: var(--text-primary); }
      &.danger { color: var(--danger); &:hover { background: rgba(231,76,60,0.08); } }
    }

    .burger {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 6px;
      z-index: 10;

      span {
        display: block;
        width: 22px; height: 1.5px;
        background: var(--text-primary);
        transition: all 0.3s;
      }

      &.active span:nth-child(1) { transform: translateY(6.5px) rotate(45deg); }
      &.active span:nth-child(2) { opacity: 0; }
      &.active span:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); }
    }

    @media (max-width: 900px) {
      .burger { display: flex; }

      .nav-links {
        position: fixed;
        top: 72px; left: 0; right: 0;
        background: var(--obsidian-2);
        border-bottom: 1px solid var(--border);
        flex-direction: column;
        align-items: stretch;
        padding: 16px;
        gap: 4px;
        transform: translateY(-100%);
        opacity: 0;
        pointer-events: none;
        transition: all 0.3s ease;

        &.open {
          transform: translateY(0);
          opacity: 1;
          pointer-events: all;
        }

        li { width: 100%; }
        a:not(.btn) { display: block; }
        .btn { width: 100%; margin-top: 4px; }
        .divider-v { width: 100%; height: 1px; margin: 8px 0; }
        .user-menu { width: 100%; }
        .user-btn { width: 100%; justify-content: flex-start; border-radius: var(--radius-sm); }
        .dropdown { position: static; box-shadow: none; margin-top: 4px; }
      }
    }
  `]
})
export class NavbarComponent {
  scrolled = signal(false);
  menuOpen = signal(false);
  userMenuOpen = signal(false);

  constructor(public auth: AuthService) {}

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 20); }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event) {
    if (!(e.target as Element).closest('.user-menu')) {
      this.userMenuOpen.set(false);
    }
  }

  toggleUserMenu() { this.userMenuOpen.update(v => !v); }

  toggleMenu() { this.menuOpen.update(v => !v); }

  logout() {
    this.userMenuOpen.set(false);
    this.menuOpen.set(false);
    this.auth.logout();
  }

  initials(): string {
    const u = this.auth.currentUser();
    if (!u) return '';
    return `${u.firstName[0]}${u.lastName[0]}`.toUpperCase();
  }
}
