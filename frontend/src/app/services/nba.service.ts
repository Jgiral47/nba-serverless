import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Player {
  _id?: string;
  player_name: string;
  team_abbreviation: string;
  age: number;
  player_height: number;
  player_weight: number;
  college: string;
  country: string;
  draft_year: number;
  draft_round: number;
  draft_number: number;
  gp: number;
  pts: number;
  reb: number;
  ast: number;
  net_rating: number;
  oreb_pct: number;
  dreb_pct: number;
  usg_pct: number;
  ts_pct: number;
  ast_pct: number;
  season: string;
}

export interface PlayersResponse {
  players: Player[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface StatsResponse {
  summary: {
    totalRecords: number;
    totalSeasons: number;
    totalTeams: number;
    seasonsRange: string;
  };
  topScorers: any[];
  statsBySeason: any[];
  topTeams: any[];
  byCountry: any[];
}

export interface UploadResponse {
  success: boolean;
  message: string;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class NbaService {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

uploadPlayers(players: any[], isFirstChunk = false): Observable<UploadResponse> {
  return this.http.post<UploadResponse>(`${this.apiUrl}/upload`, { players, isFirstChunk });
}

  getPlayers(page = 1, limit = 20, search = '', season = '', team = ''): Observable<PlayersResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (search) params = params.set('search', search);
    if (season) params = params.set('season', season);
    if (team) params = params.set('team', team);

    return this.http.get<PlayersResponse>(`${this.apiUrl}/players`, { params });
  }

  getPlayerByName(name: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/player`, {
      params: new HttpParams().set('name', name)
    });
  }

  getStats(): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${this.apiUrl}/stats`);
  }
}
