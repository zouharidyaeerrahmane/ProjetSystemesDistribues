import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LoadingService } from '../services/loading-service';
import { loadingInterceptor } from './loading-interceptor';

describe('loadingInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let loading: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([loadingInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    loading = TestBed.inject(LoadingService);
  });

  afterEach(() => controller.verify());

  it('starts on subscription and stops after a successful response', () => {
    const request$ = http.get('/accounts');
    expect(loading.isLoading()).toBe(false);
    request$.subscribe();
    expect(loading.isLoading()).toBe(true);
    controller.expectOne('/accounts').flush([]);
    expect(loading.isLoading()).toBe(false);
  });

  it('stops after an HTTP error', () => {
    http.get('/accounts').subscribe({ error: () => {} });
    controller.expectOne('/accounts').flush('Unavailable', {
      status: 503,
      statusText: 'Service Unavailable',
    });
    expect(loading.isLoading()).toBe(false);
  });

  it('stops when AsyncPipe unsubscribes, for example after navigation', () => {
    const subscription = http.get('/chatStream').subscribe();
    const request = controller.expectOne('/chatStream');
    subscription.unsubscribe();
    expect(request.cancelled).toBe(true);
    expect(loading.isLoading()).toBe(false);
  });

  it('tracks overlapping requests independently', () => {
    http.get('/accounts').subscribe();
    http.get('/customers').subscribe();
    controller.expectOne('/accounts').flush([]);
    expect(loading.isLoading()).toBe(true);
    controller.expectOne('/customers').flush([]);
    expect(loading.isLoading()).toBe(false);
  });
});
