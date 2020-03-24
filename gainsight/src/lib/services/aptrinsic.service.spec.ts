/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@contentselectorworkspacenew/ps/gainsight';

describe('AptrinsicService', () => {
  let component: AptrinsicService;
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AptrinsicService]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Aptrinsic track method', () => {
    //spyOn(window, 'aptrinsic');

    component.aptrinsicTrack(AptrinsicService.tagPlaceButton, {});

    expect(window[component.aptrinsic].track).toHaveBeenCalledTimes(1);
  });
});
