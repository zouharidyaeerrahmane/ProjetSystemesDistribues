import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NewAccount } from './new-account';

describe('NewAccount Signal Form', () => {
  let component: NewAccount;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NewAccount],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    component = TestBed.createComponent(NewAccount).componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requires a customer, a balance of at least 1000 and a type of at least 4 characters', () => {
    expect(component.accountForm().invalid()).toBe(true);
    component.accountModel.set({ balance: 999, type: 'abc', customerId: '1' });
    expect(component.accountForm.balance().invalid()).toBe(true);
    expect(component.accountForm.type().invalid()).toBe(true);
    component.accountModel.set({ balance: 1000, type: 'Current Account', customerId: '1' });
    expect(component.accountForm().valid()).toBe(true);
  });

  it('does not submit invalid data', async () => {
    await component.save(new Event('submit'));
    http.expectNone((r) => r.method === 'POST');
  });

  it('posts a numeric customer ID, displays success and resets', async () => {
    component.accountModel.set({ balance: 3400, type: 'Current Account', customerId: '1' });
    const saving = component.save(new Event('submit'));
    await Promise.resolve();
    const request = http.expectOne((r) => r.url.endsWith('/EBANK-SERVICE/accounts'));
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ balance: 3400, type: 'Current Account', customerId: 1 });
    request.flush({ id: 'new-id', ...request.request.body, createdAt: '2026-01-01' });
    await saving;
    expect(component.successMessage()).toContain('new-id');
    expect(component.accountModel().customerId).toBe('');
    expect(component.accountForm().submitting()).toBe(false);
  });

  it('preserves the form values after a server failure', async () => {
    component.accountModel.set({ balance: 3400, type: 'Current Account', customerId: '1' });
    const saving = component.save(new Event('submit'));
    await Promise.resolve();
    http.expectOne((r) => r.url.endsWith('/accounts')).flush('', {
      status: 500, statusText: 'Internal Server Error',
    });
    await saving;
    expect(component.accountModel().balance).toBe(3400);
    expect(component.errorMessage()).toContain('500');
    expect(component.accountForm().submitting()).toBe(false);
    expect(component.accountForm().valid()).toBe(true);

    const retry = component.save(new Event('submit'));
    await Promise.resolve();
    http.expectOne((r) => r.url.endsWith('/accounts')).flush({ id: 'retry-id' });
    await retry;
    expect(component.successMessage()).toContain('retry-id');
    expect(component.errorMessage()).toBe('');
  });
});
