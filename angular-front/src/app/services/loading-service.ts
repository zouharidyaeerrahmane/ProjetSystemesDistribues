import { computed, Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly pendingRequests = signal(0);
  readonly isLoading = computed(() => this.pendingRequests() > 0);

  setLoading(value: boolean): void {
    // Un compteur garde le spinner actif en cas de requêtes simultanées.
    this.pendingRequests.update((count) => Math.max(0, count + (value ? 1 : -1)));
  }
}
