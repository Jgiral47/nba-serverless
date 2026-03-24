import { Component, OnInit, signal, ViewChild, ElementRef, AfterViewInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { NbaService, StatsResponse } from '../../services/nba.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="dashboard">
      <div class="page-header">
        <div class="page-title-row">
          <lucide-icon name="bar-chart-2" [size]="32" color="#F5A623"></lucide-icon>
          <h1 class="page-title">Dashboard</h1>
        </div>
        <p class="page-desc">Estadísticas de jugadores de la NBA · Impulsado por MongoDB Atlas Serverless</p>
      </div>

      @if (loading()) {
        <div class="loading-state">
          <lucide-icon name="loader" [size]="28" color="#F5A623" class="spin-icon"></lucide-icon>
          <span>Cargando estadísticas desde MongoDB Atlas...</span>
        </div>
      }

      @if (error()) {
        <div class="error-banner">
          <div class="error-left">
            <lucide-icon name="alert-triangle" [size]="20" color="#EF4444"></lucide-icon>
            {{ error() }}
          </div>
          <a routerLink="/upload">
            <lucide-icon name="upload-cloud" [size]="14"></lucide-icon>
            Cargar datos primero
          </a>
        </div>
      }

      @if (stats()) {
        <div class="summary-grid">
          <div class="stat-card">
            <div class="stat-icon-wrap orange">
              <lucide-icon name="database" [size]="22" color="#F5A623"></lucide-icon>
            </div>
            <div class="stat-value">{{ stats()!.summary.totalRecords | number }}</div>
            <div class="stat-label">Registros de Jugadores</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon-wrap blue">
              <lucide-icon name="calendar" [size]="22" color="#3B82F6"></lucide-icon>
            </div>
            <div class="stat-value blue">{{ stats()!.summary.totalSeasons }}</div>
            <div class="stat-label">Temporadas</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon-wrap green">
              <lucide-icon name="shield" [size]="22" color="#10B981"></lucide-icon>
            </div>
            <div class="stat-value green">{{ stats()!.summary.totalTeams }}</div>
            <div class="stat-label">Equipos</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon-wrap purple">
              <lucide-icon name="clock" [size]="22" color="#8B5CF6"></lucide-icon>
            </div>
            <div class="stat-value range">{{ stats()!.summary.seasonsRange }}</div>
            <div class="stat-label">Rango de Datos</div>
          </div>
        </div>

        <div class="charts-grid">
          <div class="chart-card">
            <div class="chart-title">
              <lucide-icon name="trophy" [size]="16" color="#F5A623"></lucide-icon>
              Top 10 Máximos Anotadores (Mejor Temporada)
            </div>
            <canvas #scorersChart></canvas>
          </div>
          <div class="chart-card">
            <div class="chart-title">
              <lucide-icon name="globe" [size]="16" color="#F5A623"></lucide-icon>
              Jugadores por País (Top 10)
            </div>
            <canvas #countryChart></canvas>
          </div>
        </div>

        <div class="charts-grid single">
          <div class="chart-card">
            <div class="chart-title">
              <lucide-icon name="trending-up" [size]="16" color="#F5A623"></lucide-icon>
              Promedio de Estadísticas por Temporada (Historia NBA)
            </div>
            <canvas #seasonChart></canvas>
          </div>
        </div>

        <div class="table-card">
          <div class="table-title">
            <lucide-icon name="award" [size]="18" color="#F5A623"></lucide-icon>
            Las 10 Mejores Temporadas Anotadoras de la Historia
          </div>
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Jugador</th>
                <th>Equipo</th>
                <th>Temporada</th>
                <th>PTS</th>
              </tr>
            </thead>
            <tbody>
              @for (player of stats()!.topScorers; track player.player_name; let i = $index) {
                <tr>
                  <td class="rank">{{ i + 1 }}</td>
                  <td class="player-name">{{ player.player_name }}</td>
                  <td><span class="team-badge">{{ player.team_abbreviation }}</span></td>
                  <td class="season">{{ player.season }}</td>
                  <td class="pts-value">{{ player.pts | number:'1.1-1' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      --primary: #F5A623;
      --bg: #0A0E1A;
      --surface: #111827;
      --surface2: #1C2333;
      --border: rgba(255,255,255,0.07);
      --text: #F0F4FF;
      --text-muted: #8892A4;
      --blue: #3B82F6;
      --green: #10B981;
      --purple: #8B5CF6;
    }

    .dashboard { color: var(--text); }
    .page-header { margin-bottom: 2rem; }
    .page-title-row { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.4rem; }
    .page-title { font-size: 2rem; font-weight: 800; margin: 0; }
    .page-desc { color: var(--text-muted); margin: 0; }

    .loading-state { display: flex; align-items: center; gap: 1rem; padding: 3rem; justify-content: center; color: var(--text-muted); }
    .spin-icon { animation: spin 1.2s linear infinite; display: block; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .error-banner { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); border-radius: 10px; padding: 1rem 1.5rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; }
    .error-left { display: flex; align-items: center; gap: 0.5rem; }
    .error-banner a { color: var(--primary); text-decoration: none; font-weight: 600; display: flex; align-items: center; gap: 0.4rem; }

    .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 1rem; margin-bottom: 2rem; }

    .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem; transition: transform 0.2s, border-color 0.2s; }
    .stat-card:hover { transform: translateY(-2px); border-color: rgba(245,166,35,0.3); }

    .stat-icon-wrap { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-bottom: 0.25rem; }
    .stat-icon-wrap.orange { background: rgba(245,166,35,0.12); border: 1px solid rgba(245,166,35,0.2); }
    .stat-icon-wrap.blue   { background: rgba(59,130,246,0.12); border: 1px solid rgba(59,130,246,0.2); }
    .stat-icon-wrap.green  { background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.2); }
    .stat-icon-wrap.purple { background: rgba(139,92,246,0.12); border: 1px solid rgba(139,92,246,0.2); }

    .stat-value { font-size: 2rem; font-weight: 800; color: var(--primary); line-height: 1; }
    .stat-value.blue { color: var(--blue); }
    .stat-value.green { color: var(--green); }
    .stat-value.range { font-size: 1rem; color: var(--purple); }
    .stat-label { color: var(--text-muted); font-size: 0.85rem; }

    .charts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem; }
    .charts-grid.single { grid-template-columns: 1fr; }

    .chart-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; }
    .chart-title { font-weight: 700; margin-bottom: 1rem; font-size: 0.95rem; display: flex; align-items: center; gap: 0.5rem; }

    .table-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; }
    .table-title { font-weight: 700; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem; }

    .data-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    .data-table th { text-align: left; padding: 0.6rem 1rem; color: var(--text-muted); font-weight: 600; border-bottom: 1px solid var(--border); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .data-table td { padding: 0.75rem 1rem; border-bottom: 1px solid var(--border); }
    .data-table tr:last-child td { border-bottom: none; }
    .data-table tr:hover td { background: var(--surface2); }

    .rank { color: var(--text-muted); font-weight: 700; }
    .player-name { font-weight: 600; }
    .team-badge { background: rgba(245,166,35,0.12); border: 1px solid rgba(245,166,35,0.2); padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: 700; color: var(--primary); }
    .season { color: var(--text-muted); font-size: 0.85rem; }
    .pts-value { font-weight: 800; color: var(--primary); font-size: 1.1rem; }
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('scorersChart') scorersChartRef!: ElementRef;
  @ViewChild('countryChart') countryChartRef!: ElementRef;
  @ViewChild('seasonChart') seasonChartRef!: ElementRef;

  stats = signal<StatsResponse | null>(null);
  loading = signal(true);
  error = signal('');

  constructor(private nbaService: NbaService, private ngZone: NgZone) {}

  ngOnInit() {
    this.nbaService.getStats().subscribe({
      next: (data) => { this.stats.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.error.set('No se pudieron cargar las estadísticas. Asegúrese de que los datos se hayan cargado y la API esté en funcionamiento.'); }
    });
  }

  ngAfterViewInit() {
    const checkAndDraw = setInterval(() => {
      if (this.stats()) { clearInterval(checkAndDraw); setTimeout(() => this.createCharts(), 100); }
    }, 200);
  }

  private createCharts() {
    this.ngZone.runOutsideAngular(() => {
      const s = this.stats();
      if (!s) return;
      const grid = 'rgba(255,255,255,0.07)';
      const tick = '#8892A4';

      if (this.scorersChartRef) {
        new Chart(this.scorersChartRef.nativeElement, {
          type: 'bar',
          data: {
            labels: s.topScorers.map((p: any) => p.player_name.split(' ').pop()),
            datasets: [{ label: 'Puntos por Partido', data: s.topScorers.map((p: any) => p.pts), backgroundColor: 'rgba(245,166,35,0.7)', borderColor: '#F5A623', borderWidth: 1, borderRadius: 4 }]
          },
          options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { grid: { color: grid }, ticks: { color: tick } }, x: { grid: { color: 'transparent' }, ticks: { color: tick } } } }
        });
      }

      if (this.countryChartRef) {
        const colors = ['#F5A623','#3B82F6','#10B981','#EF4444','#8B5CF6','#F59E0B','#06B6D4','#EC4899','#84CC16','#6366F1'];
        new Chart(this.countryChartRef.nativeElement, {
          type: 'doughnut',
          data: { labels: s.byCountry.map((c: any) => c._id), datasets: [{ data: s.byCountry.map((c: any) => c.count), backgroundColor: colors, borderWidth: 0 }] },
          options: { responsive: true, plugins: { legend: { position: 'right', labels: { color: tick, font: { size: 11 } } } } }
        });
      }

      if (this.seasonChartRef) {
        new Chart(this.seasonChartRef.nativeElement, {
          type: 'line',
          data: {
            labels: s.statsBySeason.map((x: any) => x._id),
            datasets: [
              { label: 'Prom. PTS', data: s.statsBySeason.map((x: any) => parseFloat(x.avg_pts.toFixed(1))), borderColor: '#F5A623', backgroundColor: 'rgba(245,166,35,0.1)', fill: true, tension: 0.4, pointRadius: 3 },
              { label: 'Prom. REB', data: s.statsBySeason.map((x: any) => parseFloat(x.avg_reb.toFixed(1))), borderColor: '#3B82F6', backgroundColor: 'rgba(59,130,246,0.05)', fill: true, tension: 0.4, pointRadius: 3 },
              { label: 'Prom. AST', data: s.statsBySeason.map((x: any) => parseFloat(x.avg_ast.toFixed(1))), borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.05)', fill: true, tension: 0.4, pointRadius: 3 }
            ]
          },
          options: { responsive: true, plugins: { legend: { labels: { color: tick, font: { size: 11 } } } }, scales: { y: { grid: { color: grid }, ticks: { color: tick } }, x: { grid: { color: 'transparent' }, ticks: { color: tick, maxTicksLimit: 10 } } } }
        });
      }
    });
  }
}
