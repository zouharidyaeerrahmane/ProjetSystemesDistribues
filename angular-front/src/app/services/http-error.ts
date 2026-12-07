import { HttpErrorResponse } from '@angular/common/http';

export function httpErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Une erreur inattendue est survenue.';
  }

  if (error.status === 0) {
    return 'Impossible de contacter le serveur. Vérifiez la gateway (port 9999), les services et la configuration CORS.';
  }

  const detail =
    typeof error.error === 'object' && error.error !== null
      ? error.error.message
      : undefined;
  const message =
    typeof detail === 'string' && detail.trim()
      ? detail
      : error.status === 404
        ? 'La ressource demandée est introuvable.'
        : error.status === 503
          ? 'Le service est indisponible. Vérifiez son enregistrement dans Eureka.'
          : 'La requête a échoué. Veuillez réessayer.';

  return `Erreur ${error.status} : ${message}`;
}
