import { Action } from '@ngrx/store';
import { BroadcastService } from './broadcast.service';
import { NgZone } from '@angular/core';
import { TestBed } from '@angular/core/testing';

describe('BroadcastService', () => {
  let broadcastService: BroadcastService;
  let mockBroadcastChannel: any;
  let ngZone: NgZone;

  beforeEach(() => {
    mockBroadcastChannel = { postMessage: jest.fn(), close: jest.fn() };
    //global.BroadcastChannel is replaced with a function that returns mockBroadcastChannel
    (global as any).BroadcastChannel = jest.fn(() => mockBroadcastChannel);

    TestBed.configureTestingModule({});
    ngZone = TestBed.inject(NgZone);
    broadcastService = TestBed.inject(BroadcastService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(broadcastService).toBeTruthy();
  });

  it('should publish messages', () => {
    const testAction: Action = { type: 'TEST_ACTION' };

    broadcastService.publish(testAction);

    expect(mockBroadcastChannel.postMessage).toHaveBeenCalledWith(testAction);
  });

  it('should close broadcast channel when ngOnDestroy is called', () => {
    broadcastService.ngOnDestroy();

    expect(mockBroadcastChannel.close).toHaveBeenCalled();
  });

  it('should emit value from onMessage$ when a message is received', (done) => {
    const testAction: Action = { type: 'TEST_ACTION' };
    broadcastService.onMessage$.subscribe((action) => {
      expect(action).toEqual(testAction);
      done();
    });

    ngZone.run(() => mockBroadcastChannel.onmessage({ data: testAction } as MessageEvent));
  });
});
