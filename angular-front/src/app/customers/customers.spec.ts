import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Customers } from './customers';

describe('Customers', () => {
  let fixture: ComponentFixture<Customers>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Customers],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    fixture = TestBed.createComponent(Customers);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('renders customer data', () => {
    http.expectOne((r) => r.url.endsWith('/CUSTOMER-SERVICE/customers')).flush([
      { id: 1, name: 'Ali', email: 'ali@example.com' },
    ]);
    fixture.detectChanges();
    const row = fixture.nativeElement.querySelector('tbody tr') as HTMLElement;
    expect(row.textContent).toContain('Ali');
    expect(row.textContent).toContain('ali@example.com');
  });

  it('shows an empty state', () => {
    http.expectOne((r) => r.url.endsWith('/customers')).flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aucun client');
  });

  it('shows connection errors', () => {
    http.expectOne((r) => r.url.endsWith('/customers')).error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('9999');
  });
});
