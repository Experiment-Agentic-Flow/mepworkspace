import { ContentProviderFactory } from './../services/factories/content-provider.factory';
import { EMPTY } from 'rxjs';
import { TakeoffStateService } from './takeoff-state.service';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access'
import { of } from 'rxjs';
import { PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';
import { HideSystemsService } from '../services/hide-systems.service';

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
    const picklistsFacadeStub: PicklistsFacade = <any>{
      customItem$: EMPTY
    };

    const contentProviderFactoryStub: ContentProviderFactory = <any>{
      contentProvider$: of()
    };

    const hideSystemsServiceStub = <any>{
      checkHideSystems() {
        return of(false);
      }
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: ContentProviderFactory, useFactory: () => contentProviderFactoryStub },
        { provide: PicklistsFacade, useFactory: () => picklistsFacadeStub },
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub}
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "isUkLicense$" to value of "isUkLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.isUkLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "featureFlagData$" to value of "featureFlagData$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of(<any>true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.featureFlagData$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isEUContent$" to value of "isEUContent$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isEUContent$ = of(<any>{});
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.isEUContent$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isCHLicense$" to value of "isCHLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.isCHLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isCHLicense$" to value of "isCHLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.isCHLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isCountLengthEnabled$" to value of "featureCountLength$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService) as TakeoffStateService;
    subject.isCountLengthEnabled$.subscribe(e => emits.push(e));
    expect(emits[0]).toEqual(true);
  });

  it('should provide "contentProvider$"', () => {
    const providerFactory = TestBed.inject(ContentProviderFactory);
    providerFactory.contentProvider$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService) as TakeoffStateService;
    subject.contentProvider$.subscribe(e => emits.push(e));
    expect(emits[0]).toEqual({});
  });

  it('should set "customItem$" to value of "customItem$" observable from the picklists facade', () => {
    const picklistsFacadeFacade = TestBed.get(PicklistsFacade);
    picklistsFacadeFacade.customItem$ = of({});

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.customItem$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "hideSystems$" to value of "checkHideSystems" method from the HideSystemsService', () => {
    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, "checkHideSystems").and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.hideSystems$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });
});
