/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { DistributionRouter } from './distribution-router';
import { Router } from '@angular/router';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { of } from 'rxjs';

describe('Hanger Distribution Router', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [],
    })
  );

  it('should be created', () => {
    const distributionRouter: DistributionRouter = TestBed.inject(DistributionRouter);
    expect(distributionRouter).toBeTruthy();
  });

  it('should navigate to specific page', () => {
    const distributionRouter: DistributionRouter = TestBed.inject(DistributionRouter);
    const router: Router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    distributionRouter.navigate('dummy-page');

    expect(distributionRouter).toBeTruthy();
    expect(routerSpy).toHaveBeenCalled();
  });

  it('should send request on swiching selection', () => {
    const distributionRouter: DistributionRouter = TestBed.inject(DistributionRouter);
    const dotNetRequest: DotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
    const dotNetRequestSpy = jest.spyOn(dotNetRequest, 'sendRequestAsync').mockReturnValue(Promise.resolve('response'));
    const selection = of('dummy-selection');

    distributionRouter.onSelectionCommand(selection);

    expect(dotNetRequestSpy).toHaveBeenCalled();
    expect(dotNetRequestSpy).toHaveBeenCalledWith('OnSelectionCommand', [selection]);
  });
});
