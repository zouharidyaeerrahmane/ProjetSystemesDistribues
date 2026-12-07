import { Component, inject } from '@angular/core';
import { LoadingService } from '../services/loading-service';

@Component({
  selector: 'app-loading-indicator',
  template: `
    @if (loadingService.isLoading()) {
      <div class="d-flex align-items-center gap-2 my-3 text-primary" role="status">
        <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
        <span>Chargement en cours…</span>
      </div>
    }
  `,
})
export class LoadingIndicator {
  readonly loadingService = inject(LoadingService);
}
