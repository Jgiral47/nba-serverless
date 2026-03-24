import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { NbaService } from '../../services/nba.service';

interface UploadState {
  status: 'idle' | 'reading' | 'uploading' | 'success' | 'error';
  progress: number;
  message: string;
  totalRecords: number;
  fileName: string;
}

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="upload-page">
      <div class="page-header">
        <div class="page-title-row">
          <lucide-icon name="upload-cloud" [size]="32" color="#F5A623"></lucide-icon>
          <h1 class="page-title">Carga de Datos</h1>
        </div>
        <p class="page-desc">
          Carga el dataset CSV de jugadores NBA en <strong>MongoDB Atlas Serverless</strong>
          usando una función serverless de Vercel para procesar y almacenar todos los registros.
        </p>
      </div>

      <!-- Arquitectura -->
      <div class="arch-banner">
        <div class="arch-step">
          <lucide-icon name="file-text" [size]="24" color="#F5A623"></lucide-icon>
          <span class="arch-label">Archivo CSV</span>
        </div>
        <lucide-icon name="chevron-right" [size]="18" color="#F5A623"></lucide-icon>
        <div class="arch-step">
          <lucide-icon name="code-2" [size]="24" color="#F5A623"></lucide-icon>
          <span class="arch-label">Parser Angular</span>
        </div>
        <lucide-icon name="chevron-right" [size]="18" color="#F5A623"></lucide-icon>
        <div class="arch-step">
          <lucide-icon name="zap" [size]="24" color="#F5A623"></lucide-icon>
          <span class="arch-label">Vercel Function<br><small>/api/upload</small></span>
        </div>
        <lucide-icon name="chevron-right" [size]="18" color="#F5A623"></lucide-icon>
        <div class="arch-step">
          <lucide-icon name="database" [size]="24" color="#F5A623"></lucide-icon>
          <span class="arch-label">MongoDB Atlas<br><small>Serverless</small></span>
        </div>
      </div>

      <div class="upload-card">
        <div
          class="drop-zone"
          [class.has-file]="uploadState().fileName"
          [class.uploading]="uploadState().status === 'uploading' || uploadState().status === 'reading'"
          (click)="fileInput.click()"
          (dragover)="onDragOver($event)"
          (drop)="onDrop($event)"
        >
          <input #fileInput type="file" accept=".csv" style="display:none" (change)="onFileSelected($event)" />

          @if (uploadState().status === 'idle' && !uploadState().fileName) {
            <div class="drop-content">
              <lucide-icon name="upload-cloud" [size]="56" color="#F5A623" style="opacity:0.6"></lucide-icon>
              <div class="drop-text">Arrastra el CSV aquí o haz clic para seleccionar</div>
              <div class="drop-hint">Compatible con all_seasons.csv del dataset NBA de Kaggle</div>
            </div>
          }

          @if (uploadState().fileName && uploadState().status === 'idle') {
            <div class="drop-content">
              <lucide-icon name="file-check" [size]="48" color="#10B981"></lucide-icon>
              <div class="drop-text">{{ uploadState().fileName }}</div>
              <div class="drop-hint">{{ uploadState().totalRecords | number }} registros detectados · Haz clic para cambiar</div>
            </div>
          }

          @if (uploadState().status === 'reading') {
            <div class="drop-content">
              <lucide-icon name="loader" [size]="48" color="#F5A623" class="spin-icon"></lucide-icon>
              <div class="drop-text">Leyendo archivo CSV...</div>
            </div>
          }

          @if (uploadState().status === 'uploading') {
            <div class="drop-content">
              <lucide-icon name="cloud-upload" [size]="48" color="#3B82F6" class="pulse-icon"></lucide-icon>
              <div class="drop-text">Cargando a MongoDB Atlas...</div>
              <div class="progress-bar-wrap">
                <div class="progress-bar" [style.width.%]="uploadState().progress"></div>
              </div>
              <div class="drop-hint">{{ uploadState().progress }}% · Enviando lotes vía Función Serverless</div>
            </div>
          }
        </div>

        @if (uploadState().status === 'success') {
          <div class="result-card success">
            <lucide-icon name="check-circle" [size]="28" color="#10B981"></lucide-icon>
            <div>
              <div class="result-title">¡Carga Completada!</div>
              <div class="result-msg">{{ uploadState().message }}</div>
            </div>
          </div>
        }

        @if (uploadState().status === 'error') {
          <div class="result-card error">
            <lucide-icon name="alert-circle" [size]="28" color="#EF4444"></lucide-icon>
            <div>
              <div class="result-title">Error en la Carga</div>
              <div class="result-msg">{{ uploadState().message }}</div>
            </div>
          </div>
        }

        <div class="upload-actions">
          <button
            class="btn-upload"
            [disabled]="!uploadState().fileName || uploadState().status === 'uploading' || uploadState().status === 'reading'"
            (click)="uploadData()"
          >
            <lucide-icon name="rocket" [size]="18"></lucide-icon>
            @if (uploadState().status === 'uploading') {
              Cargando... {{ uploadState().progress }}%
            } @else {
              Cargar a MongoDB Atlas
            }
          </button>

          @if (uploadState().status === 'success') {
            <a routerLink="/players" class="btn-secondary">
              <lucide-icon name="arrow-right" [size]="16"></lucide-icon>
              Ver Jugadores
            </a>
          }
        </div>
      </div>

      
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
      --success: #10B981;
      --error: #EF4444;
    }

    .upload-page { color: var(--text); }
    .page-header { margin-bottom: 2rem; }
    .page-title-row { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem; }
    .page-title { font-size: 2rem; font-weight: 800; margin: 0; }
    .page-desc { color: var(--text-muted); margin: 0; line-height: 1.6; }
    .page-desc strong { color: var(--primary); }

    .arch-banner { display: flex; align-items: center; gap: 1.25rem; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem 2rem; margin-bottom: 2rem; flex-wrap: wrap; }
    .arch-step { display: flex; flex-direction: column; align-items: center; gap: 0.4rem; text-align: center; }
    .arch-label { font-size: 0.75rem; color: var(--text-muted); line-height: 1.3; }
    .arch-label small { color: var(--primary); font-size: 0.65rem; display: block; }

    .upload-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; margin-bottom: 2rem; }

    .drop-zone { border: 2px dashed var(--border); border-radius: 12px; padding: 3rem; text-align: center; cursor: pointer; transition: all 0.3s; margin-bottom: 1.5rem; }
    .drop-zone:hover, .drop-zone.has-file { border-color: var(--primary); background: rgba(245,166,35,0.04); }
    .drop-zone.uploading { border-color: #3B82F6; pointer-events: none; }

    .drop-content { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }
    .drop-text { font-size: 1.1rem; font-weight: 600; }
    .drop-hint { color: var(--text-muted); font-size: 0.85rem; }

    .spin-icon { animation: spin 1.2s linear infinite; display: block; }
    .pulse-icon { animation: pulse 1.5s ease-in-out infinite; display: block; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }

    .progress-bar-wrap { width: 300px; height: 6px; background: var(--surface2); border-radius: 3px; overflow: hidden; }
    .progress-bar { height: 100%; background: linear-gradient(90deg, var(--primary), #3B82F6); border-radius: 3px; transition: width 0.3s ease; }

    .result-card { display: flex; align-items: center; gap: 1rem; padding: 1rem 1.25rem; border-radius: 10px; margin-bottom: 1.5rem; }
    .result-card.success { background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3); }
    .result-card.error { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); }
    .result-title { font-weight: 700; }
    .result-msg { color: var(--text-muted); font-size: 0.9rem; margin-top: 0.2rem; }

    .upload-actions { display: flex; gap: 1rem; align-items: center; }

    .btn-upload { background: var(--primary); color: #000; border: none; padding: 0.75rem 2rem; border-radius: 8px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 0.5rem; }
    .btn-upload:hover:not(:disabled) { background: #E8951A; transform: translateY(-1px); }
    .btn-upload:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

    .btn-secondary { color: var(--primary); text-decoration: none; font-weight: 600; padding: 0.75rem 1.5rem; border: 1px solid rgba(245,166,35,0.3); border-radius: 8px; transition: all 0.2s; display: flex; align-items: center; gap: 0.4rem; }
    .btn-secondary:hover { background: rgba(245,166,35,0.1); }

    .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
    .info-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; }
    .info-title { font-weight: 700; margin-bottom: 1rem; color: var(--primary); display: flex; align-items: center; gap: 0.4rem; }
    .info-body { display: flex; flex-direction: column; gap: 0.6rem; }
    .info-row { display: flex; justify-content: space-between; font-size: 0.9rem; }
    .info-row span { color: var(--text-muted); }
    .info-row strong { color: var(--text); }
  `]
})
export class UploadComponent {
  uploadState = signal<UploadState>({
    status: 'idle', progress: 0, message: '', totalRecords: 0, fileName: ''
  });

  constructor(private nbaService: NbaService) {}

  onDragOver(event: DragEvent) { event.preventDefault(); }

  onDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file && file.name.endsWith('.csv')) this.processFile(file);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.processFile(file);
  }

  private processFile(file: File) {
    this.uploadState.update(s => ({ ...s, status: 'reading', fileName: file.name }));
    const reader = new FileReader();
    reader.onload = (e) => {
      const csvText = e.target?.result as string;
      const rows = this.parseCSV(csvText);
      this.uploadState.update(s => ({ ...s, status: 'idle', totalRecords: rows.length, message: '' }));
      (this as any)._parsedData = rows;
    };
    reader.readAsText(file);
  }

  private parseCSV(csv: string): any[] {
    const lines = csv.trim().split('\n');
    const rawHeaders = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const startCol = rawHeaders[0] === '' ? 1 : 0;
    const headers = rawHeaders.slice(startCol);
    return lines.slice(1)
      .map(line => {
        const values = line.split(',');
        const obj: any = {};
        headers.forEach((header, i) => {
          const val = (values[i + startCol] || '').trim().replace(/"/g, '');
          if (!header) return;
          if (header === 'season') {
            obj[header] = val;
          } else {
            const num = parseFloat(val);
            obj[header] = !isNaN(num) && val !== '' ? num : val;
          }
        });
        return obj;
      })
      .filter(row => row['player_name'] && typeof row['player_name'] === 'string' && row['player_name'].trim() !== '');
  }

  async uploadData() {
    const players = (this as any)._parsedData;
    if (!players?.length) return;
    this.uploadState.update(s => ({ ...s, status: 'uploading', progress: 0 }));
    try {
      const CHUNK_SIZE = 500;
      const chunks: any[][] = [];
      for (let i = 0; i < players.length; i += CHUNK_SIZE) {
        chunks.push(players.slice(i, i + CHUNK_SIZE));
      }
      for (let i = 0; i < chunks.length; i++) {
        await new Promise<void>((resolve, reject) => {
          this.nbaService.uploadPlayers(chunks[i], i === 0).subscribe({
            next: () => resolve(),
            error: (err) => reject(err)
          });
        });
        const progress = Math.round(((i + 1) / chunks.length) * 100);
        this.uploadState.update(s => ({ ...s, progress }));
      }
      this.uploadState.update(s => ({
        ...s, status: 'success', progress: 100,
        message: `Se cargaron exitosamente ${players.length} registros de jugadores NBA`
      }));
    } catch (err: any) {
      this.uploadState.update(s => ({
        ...s, status: 'error',
        message: err.error?.details || err.error?.error || 'Error de conexión. Asegúrate de que la API esté corriendo.'
      }));
    }
  }
}
