import { HttpEventType } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';

describe('App routing and global loading', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(App);
    router = TestBed.inject(Router);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads the default accounts route and shows the global spinner', async () => {
    await router.navigateByUrl('/');
    fixture.detectChanges();
    expect(router.url).toBe('/accounts');
    expect(fixture.nativeElement.querySelector('.spinner-border')).not.toBeNull();
    http.expectOne((r) => r.url.endsWith('/accounts')).flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.spinner-border')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Aucun compte bancaire');
  });

  it('cancels a pending list request on navigation and enables the bot route', async () => {
    await router.navigateByUrl('/accounts');
    fixture.detectChanges();
    const request = http.expectOne((r) => r.url.endsWith('/accounts'));
    await router.navigateByUrl('/bot');
    fixture.detectChanges();
    expect(request.cancelled).toBe(true);
    expect(fixture.nativeElement.querySelector('.spinner-border')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Chatbot EBank');
  });

  it('keeps the global spinner visible while a response is streaming', async () => {
    await router.navigateByUrl('/bot');
    fixture.detectChanges();
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('#query') as HTMLInputElement;
    input.value = 'Bonjour';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    const request = http.expectOne((r) => r.url.endsWith('/chatStream'));
    expect(fixture.nativeElement.querySelector('.spinner-border')).not.toBeNull();
    request.event({
      type: HttpEventType.DownloadProgress, loaded: 3, partialText: 'Bon',
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.spinner-border')).not.toBeNull();
    request.flush('Bonjour');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.spinner-border')).toBeNull();
    expect(fixture.nativeElement.querySelector('markdown')?.textContent).toContain('Bonjour');
  });
});
