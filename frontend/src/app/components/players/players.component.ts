import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { NbaService, Player, PlayersResponse } from '../../services/nba.service';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

const SEASONS = ['1996-97','1997-98','1998-99','1999-00','2000-01','2001-02','2002-03','2003-04','2004-05','2005-06','2006-07','2007-08','2008-09','2009-10','2010-11','2011-12','2012-13','2013-14','2014-15','2015-16','2016-17','2017-18','2018-19','2019-20','2020-21','2021-22','2022-23'];
const TEAMS = ['ATL','BKN','BOS','CHA','CHI','CLE','DAL','DEN','DET','GSW','HOU','IND','LAC','LAL','MEM','MIA','MIL','MIN','NOP','NYK','OKC','ORL','PHI','PHX','POR','SAC','SAS','TOR','UTA','WAS'];

@Component({
  selector: 'app-players',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="players-page">
      <div class="page-header">
        <div class="page-title-row">
          <lucide-icon name="users" [size]="32" color="#F5A623"></lucide-icon>
          <h1 class="page-title">Jugadores</h1>
        </div>
        <p class="page-desc">Busca y explora las estadísticas de los jugadores de la NBA desde 1996 hasta 2023</p>
      </div>

      <div class="filters-bar">
        <div class="search-wrap">
          <lucide-icon name="search" [size]="16" color="#8892A4" class="search-icon"></lucide-icon>
          <input class="search-input" type="text" placeholder="Buscar jugador por nombre..." [(ngModel)]="searchTerm" (ngModelChange)="onSearchChange($event)" />
          @if (searchTerm) {
            <button class="clear-btn" (click)="clearSearch()">
              <lucide-icon name="x" [size]="14"></lucide-icon>
            </button>
          }
        </div>
        <div class="select-wrap">
          <lucide-icon name="calendar" [size]="14" color="#8892A4" class="select-icon"></lucide-icon>
          <select class="filter-select" [(ngModel)]="selectedSeason" (ngModelChange)="onFilterChange()">
            <option value="">Todas las Temporadas</option>
            @for (s of seasons; track s) { <option [value]="s">{{ s }}</option> }
          </select>
        </div>
        <div class="select-wrap">
          <lucide-icon name="shield" [size]="14" color="#8892A4" class="select-icon"></lucide-icon>
          <select class="filter-select" [(ngModel)]="selectedTeam" (ngModelChange)="onFilterChange()">
            <option value="">Todos los Equipos</option>
            @for (t of teams; track t) { <option [value]="t">{{ t }}</option> }
          </select>
        </div>
        <div class="results-count">
          @if (!loading()) {
            <lucide-icon name="list" [size]="14"></lucide-icon>
            {{ response()?.pagination?.total | number }} registros
          }
        </div>
      </div>

      @if (selectedPlayer()) {
        <div class="player-detail-card">
          <button class="close-btn" (click)="selectedPlayer.set(null)">
            <lucide-icon name="x" [size]="14"></lucide-icon>
            Cerrar
          </button>
          <div class="detail-header">
            <div class="detail-avatar">{{ getInitials(selectedPlayer()!.player_name) }}</div>
            <div>
              <h2 class="detail-name">{{ selectedPlayer()!.player_name }}</h2>
              <div class="detail-meta">
                <span class="team-badge">{{ selectedPlayer()!.team_abbreviation }}</span>
                <span class="season-badge">{{ selectedPlayer()!.season }}</span>
                <span class="country-badge">
                  <lucide-icon name="globe" [size]="11"></lucide-icon>
                  {{ selectedPlayer()!.country }}
                </span>
              </div>
            </div>
          </div>
          <div class="detail-stats-grid">
            <div class="detail-stat"><span class="ds-label">PTS</span><span class="ds-val orange">{{ selectedPlayer()!.pts | number:'1.1-1' }}</span></div>
            <div class="detail-stat"><span class="ds-label">REB</span><span class="ds-val blue">{{ selectedPlayer()!.reb | number:'1.1-1' }}</span></div>
            <div class="detail-stat"><span class="ds-label">AST</span><span class="ds-val green">{{ selectedPlayer()!.ast | number:'1.1-1' }}</span></div>
            <div class="detail-stat"><span class="ds-label">Partidos</span><span class="ds-val">{{ selectedPlayer()!.gp }}</span></div>
            <div class="detail-stat"><span class="ds-label">Edad</span><span class="ds-val">{{ selectedPlayer()!.age }}</span></div>
            <div class="detail-stat"><span class="ds-label">Altura</span><span class="ds-val">{{ selectedPlayer()!.player_height | number:'1.0-0' }} cm</span></div>
            <div class="detail-stat"><span class="ds-label">Peso</span><span class="ds-val">{{ selectedPlayer()!.player_weight | number:'1.0-0' }} kg</span></div>
            <div class="detail-stat"><span class="ds-label">Universidad</span><span class="ds-val small">{{ selectedPlayer()!.college || 'N/A' }}</span></div>
            <div class="detail-stat"><span class="ds-label">Draft</span><span class="ds-val small">{{ selectedPlayer()!.draft_year }} R{{ selectedPlayer()!.draft_round }} #{{ selectedPlayer()!.draft_number }}</span></div>
            <div class="detail-stat"><span class="ds-label">NET RTG</span><span class="ds-val" [class.orange]="selectedPlayer()!.net_rating > 0" [class.red]="selectedPlayer()!.net_rating < 0">{{ selectedPlayer()!.net_rating | number:'1.1-1' }}</span></div>
            <div class="detail-stat"><span class="ds-label">USG%</span><span class="ds-val">{{ (selectedPlayer()!.usg_pct * 100) | number:'1.1-1' }}%</span></div>
            <div class="detail-stat"><span class="ds-label">TS%</span><span class="ds-val">{{ (selectedPlayer()!.ts_pct * 100) | number:'1.1-1' }}%</span></div>
          </div>
        </div>
      }

      @if (loading()) {
        <div class="loading-state">
          <lucide-icon name="loader" [size]="28" color="#F5A623" class="spin-icon"></lucide-icon>
          <span>Consultando MongoDB Atlas...</span>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Jugador</th>
                <th>Equipo</th>
                <th>Temporada</th>
                <th>Edad</th>
                <th>PTS</th>
                <th>REB</th>
                <th>AST</th>
                <th>PJ</th>
                <th>País</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (player of response()?.players; track player._id; let i = $index) {
                <tr (click)="selectPlayer(player)" class="clickable-row">
                  <td class="row-num">{{ ((currentPage() - 1) * pageSize) + i + 1 }}</td>
                  <td class="player-name">{{ player.player_name }}</td>
                  <td><span class="team-badge">{{ player.team_abbreviation }}</span></td>
                  <td class="season-cell">{{ player.season }}</td>
                  <td>{{ player.age | number:'1.0-0' }}</td>
                  <td class="stat pts">{{ player.pts | number:'1.1-1' }}</td>
                  <td class="stat reb">{{ player.reb | number:'1.1-1' }}</td>
                  <td class="stat ast">{{ player.ast | number:'1.1-1' }}</td>
                  <td>{{ player.gp }}</td>
                  <td class="country">{{ player.country }}</td>
                  <td>
                    <button class="view-btn">
                      <lucide-icon name="eye" [size]="13"></lucide-icon>
                      Ver
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="11" class="empty-state">
                  <lucide-icon name="search-x" [size]="32" color="#8892A4"></lucide-icon>
                  <div>No se encontraron jugadores que coincidan con la búsqueda</div>
                </td></tr>
              }
            </tbody>
          </table>
        </div>

        @if (response()?.pagination?.totalPages && response()!.pagination.totalPages > 1) {
          <div class="pagination">
            <button class="page-btn" [disabled]="currentPage() === 1" (click)="goToPage(1)">
              <lucide-icon name="chevrons-left" [size]="16"></lucide-icon>
            </button>
            <button class="page-btn" [disabled]="currentPage() === 1" (click)="goToPage(currentPage() - 1)">
              <lucide-icon name="chevron-left" [size]="16"></lucide-icon>
            </button>
            @for (page of visiblePages(); track page) {
              <button class="page-btn" [class.active]="page === currentPage()" (click)="goToPage(page)">{{ page }}</button>
            }
            <button class="page-btn" [disabled]="currentPage() === response()!.pagination.totalPages" (click)="goToPage(currentPage() + 1)">
              <lucide-icon name="chevron-right" [size]="16"></lucide-icon>
            </button>
            <button class="page-btn" [disabled]="currentPage() === response()!.pagination.totalPages" (click)="goToPage(response()!.pagination.totalPages)">
              <lucide-icon name="chevrons-right" [size]="16"></lucide-icon>
            </button>
            <span class="page-info">Página {{ currentPage() }} de {{ response()!.pagination.totalPages }}</span>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    :host {
      --primary: #F5A623; --bg: #0A0E1A; --surface: #111827; --surface2: #1C2333;
      --border: rgba(255,255,255,0.07); --text: #F0F4FF; --text-muted: #8892A4;
      --blue: #3B82F6; --green: #10B981; --red: #EF4444;
    }

    .players-page { color: var(--text); }
    .page-header { margin-bottom: 1.5rem; }
    .page-title-row { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.4rem; }
    .page-title { font-size: 2rem; font-weight: 800; margin: 0; }
    .page-desc { color: var(--text-muted); margin: 0; }

    .filters-bar { display: flex; gap: 0.75rem; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; }

    .search-wrap { flex: 1; min-width: 250px; position: relative; display: flex; align-items: center; }
    .search-icon { position: absolute; left: 12px; pointer-events: none; }
    .search-input { width: 100%; background: var(--surface); border: 1px solid var(--border); color: var(--text); padding: 0.6rem 2.5rem 0.6rem 2.2rem; border-radius: 8px; font-size: 0.95rem; outline: none; transition: border-color 0.2s; box-sizing: border-box; }
    .search-input:focus { border-color: var(--primary); }
    .search-input::placeholder { color: var(--text-muted); }
    .clear-btn { position: absolute; right: 10px; background: none; border: none; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; }
    .clear-btn:hover { color: var(--text); }

    .select-wrap { position: relative; display: flex; align-items: center; }
    .select-icon { position: absolute; left: 10px; pointer-events: none; }
    .filter-select { background: var(--surface); border: 1px solid var(--border); color: var(--text); padding: 0.6rem 1rem 0.6rem 2rem; border-radius: 8px; font-size: 0.9rem; cursor: pointer; outline: none; appearance: none; }
    .filter-select:focus { border-color: var(--primary); }

    .results-count { color: var(--text-muted); font-size: 0.85rem; white-space: nowrap; display: flex; align-items: center; gap: 0.4rem; }

    .player-detail-card { background: var(--surface); border: 1px solid rgba(245,166,35,0.3); border-radius: 16px; padding: 1.5rem; margin-bottom: 1.5rem; position: relative; }
    .close-btn { position: absolute; top: 1rem; right: 1rem; background: var(--surface2); border: 1px solid var(--border); color: var(--text-muted); padding: 0.3rem 0.75rem; border-radius: 6px; cursor: pointer; font-size: 0.8rem; display: flex; align-items: center; gap: 0.3rem; }
    .close-btn:hover { color: var(--text); }

    .detail-header { display: flex; gap: 1.5rem; align-items: center; margin-bottom: 1.5rem; }
    .detail-avatar { width: 64px; height: 64px; background: linear-gradient(135deg, var(--primary), #C4811A); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.2rem; color: #000; flex-shrink: 0; }
    .detail-name { font-size: 1.4rem; font-weight: 800; margin: 0 0 0.5rem; }
    .detail-meta { display: flex; gap: 0.5rem; flex-wrap: wrap; }

    .team-badge, .season-badge, .country-badge { padding: 2px 10px; border-radius: 20px; font-size: 0.78rem; font-weight: 600; display: inline-flex; align-items: center; gap: 0.3rem; }
    .team-badge { background: rgba(245,166,35,0.15); color: var(--primary); border: 1px solid rgba(245,166,35,0.3); }
    .season-badge { background: rgba(59,130,246,0.15); color: var(--blue); border: 1px solid rgba(59,130,246,0.3); }
    .country-badge { background: var(--surface2); color: var(--text-muted); border: 1px solid var(--border); }

    .detail-stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 0.75rem; }
    .detail-stat { background: var(--surface2); border-radius: 8px; padding: 0.75rem; display: flex; flex-direction: column; gap: 0.25rem; }
    .ds-label { font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
    .ds-val { font-size: 1.2rem; font-weight: 700; }
    .ds-val.small { font-size: 0.8rem; }
    .ds-val.orange { color: var(--primary); }
    .ds-val.blue { color: var(--blue); }
    .ds-val.green { color: var(--green); }
    .ds-val.red { color: var(--red); }

    .table-wrap { overflow-x: auto; border-radius: 12px; border: 1px solid var(--border); }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
    .data-table th { background: var(--surface); text-align: left; padding: 0.7rem 0.8rem; color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--border); white-space: nowrap; }
    .data-table td { padding: 0.7rem 0.8rem; border-bottom: 1px solid var(--border); background: var(--surface); }
    .data-table tr:last-child td { border-bottom: none; }
    .data-table tr.clickable-row { cursor: pointer; }
    .data-table tr.clickable-row:hover td { background: var(--surface2); }

    .row-num { color: var(--text-muted); font-size: 0.8rem; }
    .player-name { font-weight: 600; white-space: nowrap; }
    .season-cell { color: var(--text-muted); font-size: 0.85rem; white-space: nowrap; }
    .country { color: var(--text-muted); font-size: 0.85rem; }
    .stat { font-weight: 700; }
    .stat.pts { color: var(--primary); }
    .stat.reb { color: var(--blue); }
    .stat.ast { color: var(--green); }

    .view-btn { background: var(--surface2); border: 1px solid var(--border); color: var(--text-muted); padding: 4px 10px; border-radius: 6px; cursor: pointer; font-size: 0.78rem; display: flex; align-items: center; gap: 0.3rem; transition: all 0.15s; }
    .view-btn:hover { color: var(--primary); border-color: rgba(245,166,35,0.4); }

    .empty-state { text-align: center; color: var(--text-muted); padding: 3rem; display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }

    .pagination { display: flex; align-items: center; gap: 0.3rem; margin-top: 1.5rem; flex-wrap: wrap; }
    .page-btn { background: var(--surface); border: 1px solid var(--border); color: var(--text); min-width: 36px; height: 36px; padding: 0 0.5rem; border-radius: 8px; cursor: pointer; font-size: 0.9rem; transition: all 0.15s; display: flex; align-items: center; justify-content: center; }
    .page-btn:hover:not(:disabled) { background: var(--surface2); border-color: var(--primary); color: var(--primary); }
    .page-btn.active { background: var(--primary); color: #000; border-color: var(--primary); font-weight: 800; }
    .page-btn:disabled { opacity: 0.3; cursor: not-allowed; }
    .page-info { color: var(--text-muted); font-size: 0.85rem; margin-left: 0.5rem; }

    .loading-state { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 3rem; color: var(--text-muted); }
    .spin-icon { animation: spin 1.2s linear infinite; display: block; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class PlayersComponent implements OnInit {
  response = signal<PlayersResponse | null>(null);
  selectedPlayer = signal<Player | null>(null);
  loading = signal(true);
  currentPage = signal(1);
  searchTerm = '';
  selectedSeason = '';
  selectedTeam = '';
  pageSize = 20;
  seasons = SEASONS;
  teams = TEAMS;
  private searchSubject = new Subject<string>();

  constructor(private nbaService: NbaService) {
    this.searchSubject.pipe(debounceTime(400), distinctUntilChanged()).subscribe(() => {
      this.currentPage.set(1);
      this.loadPlayers();
    });
  }

  ngOnInit() { this.loadPlayers(); }
  onSearchChange(value: string) { this.searchSubject.next(value); }
  onFilterChange() { this.currentPage.set(1); this.loadPlayers(); }
  clearSearch() { this.searchTerm = ''; this.currentPage.set(1); this.loadPlayers(); }
  selectPlayer(player: Player) { this.selectedPlayer.set(player); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  loadPlayers() {
    this.loading.set(true);
    this.nbaService.getPlayers(this.currentPage(), this.pageSize, this.searchTerm, this.selectedSeason, this.selectedTeam).subscribe({
      next: (data) => { this.response.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); }
    });
  }

  goToPage(page: number) { this.currentPage.set(page); this.loadPlayers(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  visiblePages(): number[] {
    const total = this.response()?.pagination?.totalPages || 1;
    const current = this.currentPage();
    const pages: number[] = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  getInitials(name: string): string {
    return name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase();
  }
}
