import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { routes } from './app.routes';
import { LucideAngularModule } from 'lucide-angular';
import {
  Trophy, LayoutDashboard, Users, Upload, BarChart2,
  Database, Calendar, Shield, Clock, TrendingUp, Globe,
  Award, FileText, Code2, Zap, ChevronRight, UploadCloud,
  FileCheck, Loader, CloudUpload, CheckCircle, AlertCircle,
  Rocket, Package, ArrowRight, Search, X, List, Eye,
  ChevronLeft, ChevronsLeft, ChevronsRight, SearchX, AlertTriangle
} from 'lucide-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideAnimations(),
    ...LucideAngularModule.pick({
      Trophy, LayoutDashboard, Users, Upload, BarChart2,
      Database, Calendar, Shield, Clock, TrendingUp, Globe,
      Award, FileText, Code2, Zap, ChevronRight, UploadCloud,
      FileCheck, Loader, CloudUpload, CheckCircle, AlertCircle,
      Rocket, Package, ArrowRight, Search, X, List, Eye,
      ChevronLeft, ChevronsLeft, ChevronsRight, SearchX, AlertTriangle
    }).providers!
  ]
};