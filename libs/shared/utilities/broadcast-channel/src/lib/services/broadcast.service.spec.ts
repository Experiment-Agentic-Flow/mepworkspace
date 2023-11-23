import { TestBed } from '@angular/core/testing';

import { BroadcastService } from './broadcast.service';

import { Action } from '@ngrx/store';

describe('BroadcastService', () => {
  let broadcastService: BroadcastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    broadcastService = TestBed.inject(BroadcastService);
  });

  it('should be created', () => {
    expect(broadcastService).toBeTruthy();
  });

  it('should publish messages', () => {
    const action={ type: 'test' } as Action;
    const publishSpy = spyOn(broadcastService['broadcastChannel'], 'postMessage');

    broadcastService.publish(action);

    expect(publishSpy).toHaveBeenCalled();
  });

  it('should close broadcast channel when ngOnDestroy is called', () => {
    const closeSpy = spyOn(broadcastService['broadcastChannel'], 'close');

    broadcastService.ngOnDestroy();

    expect(closeSpy).toHaveBeenCalled();
  });
});
