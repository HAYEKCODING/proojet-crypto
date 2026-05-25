// ── USER LIST ─────────────────────────────────────────────────────
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { User } from '../../../core/models';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="admin-wrapper">
      <aside class="admin-sidebar">
        <div class="sidebar-brand"><span style="color:var(--gold)">◈</span><span class="brand-text">Admin</span></div>
        <nav class="sidebar-nav">
          <a routerLink="/admin" class="nav-item">📊 Dashboard</a>
          <a routerLink="/admin/formations/creer" class="nav-item">➕ Formations</a>
          <a routerLink="/admin/utilisateurs" class="nav-item active">👥 Utilisateurs</a>
        </nav>
      </aside>
      <main class="admin-main">
        <div class="admin-topbar">
          <div>
            <a routerLink="/admin" class="back-link">← Dashboard</a>
            <h1>Utilisateurs <span class="count-badge">{{ users().length }}</span></h1>
          </div>
        </div>

        @if (loading()) {
          <div class="loading-center"><div class="spinner"></div></div>
        } @else {
          <div class="admin-section">
            <div class="table-head users-head">
              <span>Utilisateur</span><span>Email</span><span>Rôle</span><span>Inscrit le</span><span>Statut</span><span>Actions</span>
            </div>
            @for (u of users(); track u.id) {
              <div class="table-row users-row">
                <div class="col-user">
                  <div class="user-avatar">{{ (u.firstName[0] + u.lastName[0]).toUpperCase() }}</div>
                  <span>{{ u.firstName }} {{ u.lastName }}</span>
                </div>
                <span class="font-mono" style="font-size:0.78rem; color:var(--text-muted)">{{ u.email }}</span>
                <span>
                  <span class="badge" [class]="u.roles.includes('ROLE_ADMIN') ? 'badge-gold' : 'badge-info'">
                    {{ u.roles.includes('ROLE_ADMIN') ? 'Admin' : 'Étudiant' }}
                  </span>
                </span>
                <span style="font-size:0.78rem; color:var(--text-muted)">{{ u.createdAt | date:'dd/MM/yy' }}</span>
                <span>
                  <span class="badge" [class]="u.isVerified ? 'badge-success' : 'badge-gold'">
                    {{ u.isVerified ? 'Vérifié' : 'Non vérifié' }}
                  </span>
                </span>
                <div style="display:flex; gap:6px;">
                  <button class="btn btn-danger btn-sm" (click)="toggleActive(u)">
                    Désactiver
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    .admin-wrapper { display:flex; min-height:100vh; padding-top:72px; }
    .admin-sidebar { width:220px; flex-shrink:0; background:var(--obsidian-2); border-right:1px solid var(--border); position:fixed; top:72px; left:0; bottom:0; display:flex; flex-direction:column; padding:16px 0; @media(max-width:768px){display:none;} }
    .sidebar-brand { display:flex; align-items:center; gap:10px; padding:8px 16px 20px; border-bottom:1px solid var(--border); margin-bottom:8px; .brand-text{font-family:var(--font-mono);font-size:0.8rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--gold);} }
    .sidebar-nav { display:flex; flex-direction:column; gap:2px; padding:0 8px; }
    .nav-item { display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--radius-sm);font-size:0.85rem;color:var(--text-secondary);text-decoration:none;transition:all var(--transition); &:hover{background:var(--obsidian-3);color:var(--text-primary);} &.active{background:rgba(201,168,76,0.1);color:var(--gold);border:1px solid rgba(201,168,76,0.15);} }
    .admin-main { flex:1; margin-left:220px; padding:32px; @media(max-width:768px){margin-left:0;padding:16px;} }
    .admin-topbar { display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:24px; .back-link{font-size:0.8rem;color:var(--text-muted);display:block;margin-bottom:4px;text-decoration:none;} h1{font-size:1.5rem;display:flex;align-items:center;gap:10px;} }
    .count-badge { font-family:var(--font-mono);font-size:0.75rem;background:rgba(201,168,76,0.1);border:1px solid var(--border-strong);color:var(--gold);padding:3px 10px;border-radius:100px; }
    .admin-section { background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden; }
    .table-head, .table-row { display:grid;gap:12px;align-items:center;padding:12px 20px; }
    .users-head, .users-row { grid-template-columns: 1.5fr 2fr 1fr 1fr 1fr 1fr; }
    .table-head { background:var(--obsidian-3);font-family:var(--font-mono);font-size:0.65rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--text-muted); }
    .table-row { border-bottom:1px solid rgba(255,255,255,0.03); &:last-child{border-bottom:none;} &:hover{background:var(--obsidian-3);} }
    .col-user { display:flex;align-items:center;gap:10px; font-size:0.875rem; }
    .user-avatar { width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--gold-dim),var(--gold));color:var(--obsidian);font-size:0.65rem;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0; }
  `]
})
export class UserListComponent implements OnInit {
  users = signal<User[]>([]);
  loading = signal(true);
  constructor(private api: ApiService) {}
  ngOnInit() {
    this.api.adminGetUsers().subscribe({ next: d => { this.users.set(d); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  toggleActive(user: User) {
    this.api.adminToggleUser(user.id, false).subscribe();
  }
}
