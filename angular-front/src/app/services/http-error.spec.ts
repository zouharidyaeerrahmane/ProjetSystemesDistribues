import { HttpErrorResponse } from '@angular/common/http';
import { httpErrorMessage } from './http-error';

describe('httpErrorMessage', () => {
  it('explains network and CORS failures', () => {
    expect(httpErrorMessage(new HttpErrorResponse({ status: 0 }))).toContain('9999');
  });

  it('does not rely on statusText, which can be empty or OK on errors', () => {
    const message = httpErrorMessage(new HttpErrorResponse({ status: 404, statusText: 'OK' }));
    expect(message).toContain('404');
    expect(message).toContain('introuvable');
  });

  it('uses a structured backend message when available', () => {
    expect(
      httpErrorMessage(new HttpErrorResponse({ status: 500, error: { message: 'Client inconnu' } })),
    ).toContain('Client inconnu');
  });

  it('handles unexpected errors', () => {
    expect(httpErrorMessage(new Error('test'))).toContain('inattendue');
  });
});
