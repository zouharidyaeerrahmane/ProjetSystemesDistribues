import { HttpEventType, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ChatState } from '../model/chat.model';
import { BotService } from './bot-service';

describe('BotService', () => {
  let service: BotService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BotService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests plain text and safely encodes the complete question', () => {
    const query = 'Comptes de Zoé & Ali ? + 100% #1';
    const states: ChatState[] = [];
    service.askAgent(query).subscribe((state) => states.push(state));
    const request = http.expectOne((r) => r.url.endsWith('/EBANKBOT-SERVICE/chat'));
    expect(request.request.params.get('query')).toBe(query);
    expect(request.request.urlWithParams).toContain('%26');
    expect(request.request.responseType).toBe('text');
    request.flush('**Bonjour !**');
    expect(states).toEqual([
      { type: 'SENT' },
      { type: 'RESPONSE', content: '**Bonjour !**', complete: true },
    ]);
  });

  it('replaces cumulative partialText and handles the final body', () => {
    const states: ChatState[] = [];
    service.askAgentStream('Bonjour').subscribe((state) => states.push(state));
    const request = http.expectOne((r) => r.url.endsWith('/chatStream'));
    expect(request.request.reportProgress).toBe(true);
    expect(request.request.responseType).toBe('text');
    request.event({ type: HttpEventType.DownloadProgress, loaded: 3, partialText: 'Bon' });
    request.event({ type: HttpEventType.DownloadProgress, loaded: 7, partialText: 'Bonjour' });
    request.flush('Bonjour !');
    expect(states).toEqual([
      { type: 'SENT' },
      { type: 'RESPONSE', content: 'Bon', complete: false },
      { type: 'RESPONSE', content: 'Bonjour', complete: false },
      { type: 'RESPONSE', content: 'Bonjour !', complete: true },
    ]);
  });

  it('ignores progress events without partial text', () => {
    const states: ChatState[] = [];
    service.askAgentStream('Bonjour').subscribe((state) => states.push(state));
    const request = http.expectOne((r) => r.url.endsWith('/chatStream'));
    request.event({ type: HttpEventType.DownloadProgress, loaded: 0 });
    request.flush('');
    expect(states).toEqual([
      { type: 'SENT' },
      { type: 'RESPONSE', content: '', complete: true },
    ]);
  });

  it.each(['askAgent', 'askAgentStream'] as const)('%s exposes an error state', (method) => {
    const states: ChatState[] = [];
    service[method]('Bonjour').subscribe((state) => states.push(state));
    http.expectOne((r) => r.url.includes('/EBANKBOT-SERVICE/')).flush('Unavailable', {
      status: 503,
      statusText: 'Service Unavailable',
    });
    const last = states.at(-1);
    expect(last?.type).toBe('ERROR');
    if (last?.type === 'ERROR') {
      expect(last.errorMessage).toContain('503');
    }
  });
});
