import { HttpEventType, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMarkdown } from 'ngx-markdown';
import { loadingInterceptor } from '../interceptors/loading-interceptor';
import { LoadingService } from '../services/loading-service';
import { Bot } from './bot';

describe('Bot', () => {
  let fixture: ComponentFixture<Bot>;
  let http: HttpTestingController;
  let loading: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Bot],
      providers: [
        provideHttpClient(withInterceptors([loadingInterceptor])),
        provideHttpClientTesting(),
        provideMarkdown(),
      ],
    });
    fixture = TestBed.createComponent(Bot);
    http = TestBed.inject(HttpTestingController);
    loading = TestBed.inject(LoadingService);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function ask(query: string): void {
    const input = fixture.nativeElement.querySelector('#query') as HTMLInputElement;
    input.value = query;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
  }

  it('ignores empty questions', () => {
    fixture.componentInstance.query = '  ';
    fixture.componentInstance.ask();
    http.expectNone(() => true);
    expect(fixture.componentInstance.isAsking()).toBe(false);
  });

  it('renders streamed Markdown, keeps loading until completion and re-enables the form', async () => {
    ask('Liste des comptes');
    const request = http.expectOne((r) => r.url.endsWith('/chatStream'));
    expect(loading.isLoading()).toBe(true);
    expect((fixture.nativeElement.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    request.event({
      type: HttpEventType.DownloadProgress,
      loaded: 16,
      partialText: '**Compte**',
    });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('markdown strong')?.textContent).toBe('Compte');
    expect(loading.isLoading()).toBe(true);
    request.flush('**Compte bancaire**');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('markdown strong')?.textContent).toBe('Compte bancaire');
    expect(loading.isLoading()).toBe(false);
    expect((fixture.nativeElement.querySelector('button') as HTMLButtonElement).disabled).toBe(false);
  });

  it('supports classic mode and does not render scripts from Markdown', async () => {
    fixture.componentInstance.streaming = false;
    ask('Bonjour');
    http.expectOne((r) => r.url.endsWith('/chat')).flush(
      '**Bonjour**<script>alert("unsafe")</script>',
    );
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('markdown strong')?.textContent).toBe('Bonjour');
    expect(fixture.nativeElement.querySelector('markdown script')).toBeNull();
  });

  it('shows a failure and allows asking again', () => {
    ask('Bonjour');
    http.expectOne((r) => r.url.endsWith('/chatStream')).flush('', {
      status: 503, statusText: 'Service Unavailable',
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('503');
    expect(fixture.componentInstance.isAsking()).toBe(false);
    expect(loading.isLoading()).toBe(false);
    ask('Réessayer');
    http.expectOne((r) => r.url.endsWith('/chatStream')).flush('Bonjour');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });

  it('cancels the stream and stops loading on navigation', () => {
    ask('Bonjour');
    const request = http.expectOne((r) => r.url.endsWith('/chatStream'));
    fixture.destroy();
    expect(request.cancelled).toBe(true);
    expect(loading.isLoading()).toBe(false);
  });
});
