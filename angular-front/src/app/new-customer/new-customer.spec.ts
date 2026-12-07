import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NewCustomer } from './new-customer';

describe('NewCustomer Signal Form', () => {
  let component: NewCustomer;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NewCustomer],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    component = TestBed.createComponent(NewCustomer).componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('validates name and email', () => {
    expect(component.customerForm().invalid()).toBe(true);
    component.customerModel.set({ name: 'Ali', email: 'invalid' });
    expect(component.customerForm.email().invalid()).toBe(true);
    component.customerModel.set({ name: 'Ali', email: 'ali@example.com' });
    expect(component.customerForm().valid()).toBe(true);
  });

  it('saves a customer and shows a confirmation', async () => {
    component.customerModel.set({ name: 'Ali', email: 'ali@example.com' });
    const saving = component.save(new Event('submit'));
    await Promise.resolve();
    const request = http.expectOne((r) => r.url.endsWith('/CUSTOMER-SERVICE/customers'));
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ name: 'Ali', email: 'ali@example.com' });
    request.flush({ id: 4, ...request.request.body });
    await saving;
    expect(component.successMessage()).toContain('Ali (ID 4)');
    expect(component.customerModel()).toEqual({ name: '', email: '' });
  });

  it('allows retrying the same values after a network failure', async () => {
    component.customerModel.set({ name: 'Ali', email: 'ali@example.com' });
    const saving = component.save(new Event('submit'));
    await Promise.resolve();
    http.expectOne((r) => r.url.endsWith('/customers')).error(new ProgressEvent('error'));
    await saving;
    expect(component.errorMessage()).toContain('9999');
    expect(component.customerForm().valid()).toBe(true);

    const retry = component.save(new Event('submit'));
    await Promise.resolve();
    http.expectOne((r) => r.url.endsWith('/customers')).flush({
      id: 4, name: 'Ali', email: 'ali@example.com',
    });
    await retry;
    expect(component.successMessage()).toContain('Ali');
    expect(component.errorMessage()).toBe('');
  });
});
