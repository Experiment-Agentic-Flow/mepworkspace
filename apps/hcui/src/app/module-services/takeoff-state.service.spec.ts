import { ContentProviderFactory } from './../services/factories/content-provider.factory';
import { EMPTY } from 'rxjs';
import { TakeoffStateService } from './takeoff-state.service';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/persist';
import { DrawingsFacade, Drawing } from '@hcworkspace/drawings';
import { of } from 'rxjs';

describe('TakeoffStateService', () => {
  beforeEach(() => {
    const licenseFacadeStub: LicenseFacade = <any>{
      isUkLicenseFlag$: EMPTY,
      featureFlagData$: EMPTY,
      isEUContent$: EMPTY,
      isCHLicenseFlag$: EMPTY,
      featureCountLength$: EMPTY
    };

    const drawingsFacadeStub: DrawingsFacade = <any>{
      allDrawings$: EMPTY
    };

    const contentProviderFactoryStub: ContentProviderFactory = <any>{
      getContentProvider() {}
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: ContentProviderFactory, useFactory: () => contentProviderFactoryStub }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(TakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "isUkLicense$" to value of "isUkLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.isUkLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "featureFlagData$" to value of "featureFlagData$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureFlagData$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.featureFlagData$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isEUContent$" to value of "isEUContent$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isEUContent$ = of({});
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.isEUContent$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isCHLicense$" to value of "isCHLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.isCHLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isCHLicense$" to value of "isCHLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.isCHLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isCountLengthEnabled$" to value of "featureCountLength$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService) as TakeoffStateService;
    subject.isCountLengthEnabled$.subscribe(e => emits.push(e));
    expect(emits[0]).toEqual(true);
  });
});
