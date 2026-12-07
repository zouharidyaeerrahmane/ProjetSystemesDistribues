import { LoadingService } from './loading-service';

describe('LoadingService', () => {
  it('starts idle', () => {
    expect(new LoadingService().isLoading()).toBe(false);
  });

  it('stays active until every concurrent request has finished', () => {
    const service = new LoadingService();
    service.setLoading(true);
    service.setLoading(true);
    service.setLoading(false);
    expect(service.isLoading()).toBe(true);
    service.setLoading(false);
    expect(service.isLoading()).toBe(false);
  });

  it('does not let the counter become negative', () => {
    const service = new LoadingService();
    service.setLoading(false);
    service.setLoading(true);
    expect(service.isLoading()).toBe(true);
  });
});
