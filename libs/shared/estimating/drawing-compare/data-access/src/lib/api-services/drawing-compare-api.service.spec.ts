import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { DrawingCompareApiService } from './drawing-compare-api.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';

describe('DrawingCompareApiService', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const licenseFacadeStub = MockService(LicenseFacade, {
      featureRealignDrawings$: of(false)
    });
    TestBed.configureTestingModule({
      providers: [
        DrawingCompareApiService,
        provideMockStore({}),
        provideMockActions(() => actions$),
        { provide: LicenseFacade, useValue: licenseFacadeStub },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('featureRealignDrawings$', () => {
    it('should provide the feature flag from license facade', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureRealignDrawings$ = of(true);
      const subject = TestBed.inject(DrawingCompareApiService);

      subject.featureRealignDrawings$.subscribe((featureFlag) => { expect(featureFlag).toBe(true); });
    });
  });
});
