/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from './aptrinsic.service';

describe('AptrinsicService', () => {
  let service: AptrinsicService;
  const aptrinsic = 'aptrinsic';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AptrinsicService],
    });
    service = TestBed.inject(AptrinsicService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('aptrinsicTrack', () => {
    window[aptrinsic] = () => {};
    spyOn(window as any, aptrinsic).and.callFake(() => {});
    service.aptrinsicTrack({}, {});
    expect(window[aptrinsic]).toHaveBeenCalledTimes(1);
    expect(window[aptrinsic]).toHaveBeenCalledWith('track', {}, {});
  });

  it('aptrinsicTrack null track function', () => {
    const event = 'someEvent';
    const parameters = 'someParameters';
    window[aptrinsic] = undefined;
    service.aptrinsicTrack(event as any, parameters as any);
    expect(window[aptrinsic]).toBeUndefined();
  });

  it('shouldTrackData false', () => {
    const testFunction = () => {
      return 'something';
    };
    window[aptrinsic] = testFunction;
    service.shouldTrackData(false);
    const result = (window as any).aptrinsic();
    expect(result).toEqual(undefined);
    expect(service.trackFunction).toEqual(testFunction);
  });

  it('shouldTrackData true', () => {
    const testFunction = () => {
      return 'something';
    };
    service.trackFunction = testFunction;
    service.shouldTrackData(true);
    expect(window[aptrinsic]).toEqual(testFunction);
  });

  it('shouldTrackData trackFunction defined', () => {
    const testFunction = () => {
      return null;
    };
    service.trackFunction = testFunction;
    service.shouldTrackData(false);
    const result = (window as any).aptrinsic();
    expect(result).toEqual(undefined);
  });

  it('shouldTrackData trackFunction undefined', () => {
    service.trackFunction = undefined;
    window[aptrinsic] = () => {};
    service.shouldTrackData(true);
    expect(service.trackFunction).toBeUndefined();
    expect(window[aptrinsic]).toBeDefined();
  });
});
