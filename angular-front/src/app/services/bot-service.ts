import { HttpClient, HttpEventType, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, filter, map, Observable, of, startWith } from 'rxjs';
import { environment } from '../../environments/environment';
import { ChatState } from '../model/chat.model';
import { httpErrorMessage } from './http-error';

@Injectable({ providedIn: 'root' })
export class BotService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.gatewayUrl}/EBANKBOT-SERVICE`;

  askAgent(query: string): Observable<ChatState> {
    return this.http
      .get(`${this.url}/chat`, {
        params: new HttpParams().set('query', query),
        responseType: 'text',
      })
      .pipe(
        map((content): ChatState => ({ type: 'RESPONSE', content, complete: true })),
        startWith<ChatState>({ type: 'SENT' }),
        catchError((error: unknown) =>
          of<ChatState>({ type: 'ERROR', errorMessage: httpErrorMessage(error) }),
        ),
      );
  }

  askAgentStream(query: string): Observable<ChatState> {
    return this.http
      .get(`${this.url}/chatStream`, {
        params: new HttpParams().set('query', query),
        responseType: 'text',
        observe: 'events',
        reportProgress: true,
      })
      .pipe(
        map((event): ChatState | null => {
          switch (event.type) {
            case HttpEventType.Sent:
              return { type: 'SENT' };
            case HttpEventType.DownloadProgress:
              // partialText contient déjà TOUT le texte reçu, pas seulement le dernier morceau.
              return event.partialText === undefined
                ? null
                : { type: 'RESPONSE', content: event.partialText, complete: false };
            case HttpEventType.Response:
              return { type: 'RESPONSE', content: event.body ?? '', complete: true };
            default:
              return null;
          }
        }),
        filter((state): state is ChatState => state !== null),
        catchError((error: unknown) =>
          of<ChatState>({ type: 'ERROR', errorMessage: httpErrorMessage(error) }),
        ),
      );
  }
}
