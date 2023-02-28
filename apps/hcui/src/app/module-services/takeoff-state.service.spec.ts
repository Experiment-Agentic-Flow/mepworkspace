import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { PicklistsFacade } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EMPTY, of } from 'rxjs';
import { HideSystemsService } from '../services/hide-systems.service';
import { ContentProviderFactory } from './../services/factories/content-provider.factory';
import { TakeoffStateService } from './takeoff-state.service';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';

describe('TakeoffStateService', () => {
  beforeEach(() => {
    const licenseFacadeStub: LicenseFacade = <any>{
      isUkLicenseFlag$: EMPTY,
      featureFlagData$: EMPTY,
      isEUContent$: EMPTY,
      isCHLicenseFlag$: EMPTY,
    };

    const drawingsFacadeStub: DrawingsFacade = <any>{
      allDrawings$: EMPTY,
    };
    const picklistsFacadeStub: PicklistsFacade = <any>{
      customItem$: EMPTY,
    };

    const contentProviderFactoryStub: ContentProviderFactory = <any>{
      contentProvider$: of(),
    };

    const contentViewTypeServiceStub: ContentViewTypeService = <any> {
      contentViewType$: of(),
    }

    const applicationSettingsFacadeStub: ApplicationSettingsFacade = <any> {
      region$: of(),
    }

    const hideSystemsServiceStub = <any>{
      checkHideSystems() {
        return of(false);
      },
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: ContentProviderFactory, useFactory: () => contentProviderFactoryStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: ContentViewTypeService, useFactory: () => contentViewTypeServiceStub },
        { provide: PicklistsFacade, useFactory: () => picklistsFacadeStub },
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "isUkLicense$" to value of "isUkLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.isUkLicense$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "featureFlagData$" to value of "featureFlagData$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of(<any>true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.featureFlagData$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isEUContent$" to value of "isEUContent$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isEUContent$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.isEUContent$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isCHLicense$" to value of "isCHLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.isCHLicense$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isCHLicense$" to value of "isCHLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.isCHLicense$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should provide "contentProvider$"', () => {
    const providerFactory = TestBed.inject(ContentProviderFactory);
    providerFactory.contentProviders$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService) as TakeoffStateService;
    subject.contentProviders$.subscribe((e) => emits.push(e));
    expect(emits[0]).toEqual({});
  });

  it('should set "customItem$" to value of "customItem$" observable from the picklists facade', () => {
    const picklistsFacade = TestBed.inject(PicklistsFacade);
    picklistsFacade.customItem$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.customItem$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "hideSystems$" to value of "checkHideSystems" method from the HideSystemsService', () => {
    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.hideSystems$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "contentViewType$" to value of "viewType$" from ContentViewTypeService', () => {
    const contentViewTypeService = TestBed.inject(ContentViewTypeService);
    contentViewTypeService.viewType$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.contentViewType$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "region$" to value of "region$" from ApplicationSettingsFacade', () => {
    const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    applicationSettingsFacade.region$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(TakeoffStateService);
    subject.region$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });
});
