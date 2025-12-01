import { Component, ChangeDetectionStrategy, signal, computed, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { SupabaseService } from './services/supabase.service';
import { Medicion } from './models/medicion.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, DatePipe]
})
export class AppComponent implements OnInit, OnDestroy {
  private supabaseService = inject(SupabaseService);
  private pollingInterval: any;

  measurements = signal<Medicion[]>([]);
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);

  latestMeasurement = computed(() => this.measurements()?.[0] ?? null);

  alertStatus = computed<'safe' | 'warning' | 'danger' | 'normal'>(() => {
    const latest = this.latestMeasurement();
    if (!latest) {
      return 'normal';
    }
    const distance = latest.datos_sensor.distancia_cm;
    if (distance >= 0 && distance <= 15) {
      return 'safe'; // Green
    }
    if (distance > 15 && distance <= 25) {
      return 'warning'; // Yellow
    }
    if (distance >= 30) {
      return 'danger'; // Red
    }
    return 'normal'; // Neutral state for values between 25 and 30
  });

  cardClasses = computed(() => {
    switch (this.alertStatus()) {
      case 'safe':
        return 'bg-green-500/90 ring-4 ring-green-400';
      case 'warning':
        return 'bg-amber-500/90 ring-4 ring-amber-400';
      case 'danger':
        return 'bg-red-500/90 ring-4 ring-red-400';
      default:
        return 'bg-slate-800 ring-2 ring-slate-700';
    }
  });

  ngOnInit(): void {
    this.fetchData();
    this.pollingInterval = setInterval(() => this.fetchData(), 5000); // Poll every 5 seconds
  }

  ngOnDestroy(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }
  }

  async fetchData(): Promise<void> {
    if (this.measurements().length === 0) {
      this.isLoading.set(true);
    }
    this.error.set(null);

    try {
      const { data, error } = await this.supabaseService.getDistanceMeasurements();
      
      if (error) {
        throw new Error(error.message);
      }
      
      if (data) {
        this.measurements.set(data);
      }

    } catch (e: any) {
      this.error.set('Failed to fetch data from Supabase. Please check the console.');
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }
}
