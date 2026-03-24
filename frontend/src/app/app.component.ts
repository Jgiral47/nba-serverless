import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Trophy, LayoutDashboard, Users, Upload } from 'lucide-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, LucideAngularModule],
  providers: [
    { provide: 'lucide-icons', useValue: { Trophy, LayoutDashboard, Users, Upload } }
  ],
  template: `
    <div class="app-shell">
      <nav class="navbar">
        <div class="nav-brand">
          <div class="nav-logo-wrap">
            <lucide-icon name="trophy" [size]="22" color="#F5A623"></lucide-icon>
          </div>
          <span class="nav-title">NBA <span class="nav-accent">Stats</span></span>
          <span class="nav-sub">Plataforma Serverless</span>
        </div>
        <ul class="nav-links">
          <li>
            <a routerLink="/dashboard" routerLinkActive="active">
              <lucide-icon name="layout-dashboard" [size]="16"></lucide-icon>
              Dashboard
            </a>
          </li>
          <li>
            <a routerLink="/players" routerLinkActive="active">
              <lucide-icon name="users" [size]="16"></lucide-icon>
              Jugadores
            </a>
          </li>
          <li>
            <a routerLink="/upload" routerLinkActive="active">
              <lucide-icon name="upload" [size]="16"></lucide-icon>
              Cargar Dataset
            </a>
          </li>
        </ul>
      </nav>
      <main class="main-content">
        <router-outlet />
      </main>
      <footer class="footer">
        <span>Plataforma NBA Stats &nbsp;·&nbsp; Arquitectura Serverless &nbsp;·&nbsp; MongoDB Atlas + Vercel Functions + Angular 21</span>
      </footer>
    </div>
  `,
  styles: [`
    :host {
      --primary: #F5A623;
      --primary-dark: #C4811A;
      --bg: #0A0E1A;
      --surface: #111827;
      --surface2: #1C2333;
      --border: rgba(255,255,255,0.07);
      --text: #F0F4FF;
      --text-muted: #8892A4;
      --accent: #3B82F6;
      display: block;
      font-family: 'Barlow', 'Segoe UI', sans-serif;
    }
    .app-shell { min-height: 100vh; background: var(--bg); color: var(--text); display: flex; flex-direction: column; }
    .navbar { background: var(--surface); border-bottom: 1px solid var(--border); padding: 0 2rem; display: flex; align-items: center; justify-content: space-between; height: 64px; position: sticky; top: 0; z-index: 100; }
    .nav-brand { display: flex; align-items: center; gap: 0.6rem; }
    .nav-logo-wrap { width: 36px; height: 36px; background: rgba(245,166,35,0.12); border: 1px solid rgba(245,166,35,0.25); border-radius: 10px; display: flex; align-items: center; justify-content: center; }
    .nav-title { font-size: 1.3rem; font-weight: 800; letter-spacing: -0.5px; color: var(--text); }
    .nav-accent { color: var(--primary); }
    .nav-sub { font-size: 0.7rem; color: var(--text-muted); background: var(--surface2); padding: 2px 8px; border-radius: 20px; border: 1px solid var(--border); }
    .nav-links { list-style: none; display: flex; gap: 0.25rem; margin: 0; padding: 0; }
    .nav-links a { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); text-decoration: none; padding: 0.5rem 1rem; border-radius: 8px; font-size: 0.9rem; font-weight: 500; transition: all 0.2s; border: 1px solid transparent; }
    .nav-links a:hover { color: var(--text); background: var(--surface2); }
    .nav-links a.active { color: var(--primary); background: rgba(245,166,35,0.08); border-color: rgba(245,166,35,0.2); }
    .main-content { flex: 1; padding: 2rem; max-width: 1400px; margin: 0 auto; width: 100%; box-sizing: border-box; }
    .footer { text-align: center; padding: 1rem; color: var(--text-muted); font-size: 0.75rem; border-top: 1px solid var(--border); background: var(--surface); }
  `]
})
export class AppComponent {}
