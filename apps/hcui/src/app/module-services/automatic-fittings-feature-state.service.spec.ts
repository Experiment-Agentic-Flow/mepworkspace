import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { AutomaticFittingsFeatureStateService } from './automatic-fittings-feature-state.service';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';

describe('AutomaticFittingsFeatureStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureDevAutomaticFittingsPreview$: EMPTY,
  });

  const coreTakeoffFacadeStub = MockService(CoreTakeoffFacade, {
    measureReadOnly$: EMPTY,
    activeTakeoff$: EMPTY,
  });

  const libraryTakeoffFacadeStub = MockService(LibraryTakeoffFacade, {
    selectedSize$: EMPTY,
  });

  const customItemsTakeofFacadeStub = MockService(CustomItemsTakeoffFacade, {
    contentSize$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AutomaticFittingsFeatureStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
        {
          provide: CoreTakeoffFacade,
          useFactory: () => coreTakeoffFacadeStub,
        },
        {
          provide: LibraryTakeoffFacade,
          useFactory: () => libraryTakeoffFacadeStub,
        },
        {
          provide: CustomItemsTakeoffFacade,
          useFactory: () => customItemsTakeofFacadeStub,
        },
      ],
    });
  });

  it('should set featureDevAutomaticFittingsPreview$ with the featureDevAutomaticFittingsPreview$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevAutomaticFittingsPreview$ = of(true);

    const service: AutomaticFittingsFeatureStateService = TestBed.inject(AutomaticFittingsFeatureStateService);
    let result = false;
    service.featureDevAutomaticFittingsPreview$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

  [true, false].forEach((testcase) => {
    it('should set measureReadOnly$ with the measureReadOnly$ from CoreTakeoffFacade', () => {
      const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.measureReadOnly$ = of(testcase);

      const service: AutomaticFittingsFeatureStateService = TestBed.inject(AutomaticFittingsFeatureStateService);
      let result = false;
      service.measureReadOnly$.subscribe((res) => (result = res));

      expect(result).toEqual(testcase);
    });
  });

  it('should set activeTakeoff$ with the activeTakeoff$ from CoreTakeoffFacade', () => {
    const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
    coreTakeoffFacade.activeTakeoff$ = of(<ActiveTakeoff>{description: 'testDescription'});

    const service: AutomaticFittingsFeatureStateService = TestBed.inject(AutomaticFittingsFeatureStateService);
    let result = <ActiveTakeoff>{};
    service.activeTakeoff$.subscribe((res) => (result = res));

    expect(result.description).toEqual("testDescription");
  });

  it('should set selectedSize$ with the selectedSize$ from LibraryTakeoffFacade', () => {
    const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
    libraryTakeoffFacade.selectedSize$ = of('2x3');

    const service: AutomaticFittingsFeatureStateService = TestBed.inject(AutomaticFittingsFeatureStateService);
    let result = '';
    service.selectedSize$.subscribe((res) => (result = res));

    expect(result).toEqual("2x3");
  });

  it('should set contentSize$ with the contentSize$ from CustomItemsTakeoffFacade', () => {
    const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
    customItemsTakeoffFacade.contentSize$ = of('5');

    const service: AutomaticFittingsFeatureStateService = TestBed.inject(AutomaticFittingsFeatureStateService);
    let result = '';
    service.contentSize$.subscribe((res) => (result = res));

    expect(result).toEqual("5");
  });
});
