/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { DistributionRouter } from './distribution-router';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Observable, of } from 'rxjs';

describe('Hanger Distribution Router', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
    })
  );

  it('should be created', () => {
    const distributionRouter: DistributionRouter = TestBed.inject(DistributionRouter);
    expect(distributionRouter).toBeTruthy();
  });

  it('should navigate to specific page', () => {
    const distributionRouter: DistributionRouter = TestBed.inject(DistributionRouter);
    const router: Router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    distributionRouter.navigate('dummy-page');

    expect(distributionRouter).toBeTruthy();
    expect(routerSpy).toHaveBeenCalled();
  });

  it('should send request on swiching selection', () => {
    const distributionRouter: DistributionRouter = TestBed.inject(DistributionRouter);
    const dotNetRequest: DotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
    const dotNetRequestSpy = spyOn(dotNetRequest, 'sendRequestAsync').and.returnValue(Promise.resolve('response'));
    const selection = of('dummy-selection');

    distributionRouter.onSelectionCommand(selection);

    expect(dotNetRequestSpy).toHaveBeenCalled();
    expect(dotNetRequestSpy).toHaveBeenCalledWith('OnSelectionCommand', [selection]);
  });
});
