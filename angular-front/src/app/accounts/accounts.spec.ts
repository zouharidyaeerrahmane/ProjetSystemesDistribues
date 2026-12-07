import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Accounts } from './accounts';

describe('Accounts', () => {
  let fixture: ComponentFixture<Accounts>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Accounts],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    fixture = TestBed.createComponent(Accounts);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('renders the account fields from the backend', () => {
    http.expectOne((r) => r.url.endsWith('/EBANK-SERVICE/accounts')).flush([
      { id: 'abc-123', balance: 3400, createdAt: '2026-01-01T12:00:00Z', type: 'Current Account', customerId: 1 },
    ]);
    fixture.detectChanges();
    const row = fixture.nativeElement.querySelector('tbody tr') as HTMLElement;
    expect(row.textContent).toContain('abc-123');
    expect(row.textContent).toContain('Current Account');
    expect(row.querySelectorAll('td')).toHaveLength(5);
  });

  it('shows an empty state', () => {
    http.expectOne((r) => r.url.endsWith('/accounts')).flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aucun compte bancaire');
  });

  it('shows an error and allows retrying', () => {
    http.expectOne((r) => r.url.endsWith('/accounts')).flush('', {
      status: 404, statusText: 'Not Found',
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('404');
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/accounts')).flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });

  it('cancels the pending request when the component is destroyed', () => {
    const request = http.expectOne((r) => r.url.endsWith('/accounts'));
    fixture.destroy();
    expect(request.cancelled).toBe(true);
  });
});
