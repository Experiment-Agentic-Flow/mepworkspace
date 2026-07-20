import { TestBed } from '@angular/core/testing';
import { of, Subscription } from 'rxjs';

import { LifeCycleService } from './life-cycle.service';

describe('LifeCycleService', () => {
  let service: LifeCycleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LifeCycleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should unsubscribe from all subscriptions when calling ngOnDestroy', () => {
    const subscriptions = [];
    subscriptions.push(
      of('test').subscribe(() => {
        service.unsubscribeSubscriptions(subscriptions);
        subscriptions.forEach((s: Subscription) => {
          expect(s.closed).toEqual(true);
        });
      })
    );
  });
});
