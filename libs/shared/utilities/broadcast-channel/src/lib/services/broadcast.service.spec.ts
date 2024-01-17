import { Action, Store } from '@ngrx/store';
import { NgZone } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { BroadcastService } from './broadcast.service';

describe('BroadcastService', () => {
  let broadcastService: BroadcastService;
  let mockBroadcastChannel: any;
  let ngZone: NgZone;

  beforeEach(() => {
    mockBroadcastChannel = { postMessage: jest.fn(), close: jest.fn() };
    //global.BroadcastChannel is replaced with a function that returns mockBroadcastChannel
    (global as any).BroadcastChannel = jest.fn(() => mockBroadcastChannel);

    TestBed.configureTestingModule({ providers: [provideMockStore({})] });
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

  it('should dispatch action from onMessage$ when a message with an action is received', () => {
    const testAction: Action = { type: 'TEST_ACTION' };
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');

    ngZone.run(() => mockBroadcastChannel.onmessage({ data: testAction } as MessageEvent));

    expect(storeMock.dispatch).toHaveBeenCalledWith(testAction);
  });
});
