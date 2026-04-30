import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { EcuiSharedEstimatesStateService } from './ecui-shared-estimates-state.service';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';

describe('EcuiSharedEstimatesStateService', () => {
  let service: EcuiSharedEstimatesStateService;
  let annotationsFacade: AnnotationsFacade;
  let estimatesFacade: EstimatesFacade;
  let sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade;

  const sharedUserSettingsFacadeStub = <any>{
    saveUserSettings(settings) {},
  };

  const sharedUserCompanySettingsStateServiceStub = <any>{
    userCompanySettings$: of(),
  };

  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;

  sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
    get userCompanySettings$() {
      return of();
    },
    get userCompanySettings() {
      return signal({});
    },
  });
  spyOnAllFunctions(sharedUserCompanySettingsApi);

  beforeEach(() => {
    sharedUserCompanySettingsFacade = MockService(SharedUserCompanySettingsFacade, {
      userCompanySettings$: of({} as any),
    });

    estimatesFacade = MockService(EstimatesFacade, {
      get selectedEstimateMeasurementSystem$() {
        return of(MeasurementSystem.UsScale);
      },
    });


    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    TestBed.configureTestingModule({
      providers: [
        provideMockStore({}),
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: SharedUserSettingsFacade, userFactory: () => sharedUserSettingsFacadeStub },
        {
          provide: SharedUserCompanySettingsApi,
          useValue: sharedUserCompanySettingsApi,
        },
      ],
    });
    service = TestBed.inject(EcuiSharedEstimatesStateService);
  });

  describe('constructor', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('clearSelectedAnnotationGroup', () => {
    it('should call the clearSelectedAnnotationGroup on the AnnotationsFacade when clearSelectedAnnotationGroup is called', () => {
      service.clearSelectedAnnotationGroup();

      expect(annotationsFacade.clearSelectedAnnotations).toHaveBeenCalled();
    });
  });

  describe('unlinkTakeoffs', () => {
    it('should call the unlinkTakeoffs on the AnnotationsFacade when unlinkTakeoffs is called', () => {
      service.unlinkTakeoffs([{ takeoffId: '1' }]);

      expect(annotationsFacade.unlinkTakeoffs).toHaveBeenCalledWith(<UnlinkTakeoffId[]>[{ takeoffId: '1' }]);
    });
  });

  describe('general', () => {
    it('should set up isMetricAnnotations', () => {
      let measurementSystem = MeasurementSystem.UsScale;
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      const facadeSpy = spyOnProperty(estimatesFacadeStub, 'selectedEstimateMeasurementSystem$', 'get').and.returnValue(of(measurementSystem));
      const subject = TestBed.inject(EcuiSharedEstimatesStateService);

      expect(subject.isMetricAnnotations).toBe(false);

      expect(subject.getDrawingAreaUnit()).toBe("sqft");
      expect(subject.getDrawingLengthUnit()).toBe("ft");
      expect(subject.getDrawingCountUnit()).toBe("each");

      subject.isMetricAnnotations = true;

      expect(subject.getDrawingAreaUnit()).toBe("m2");
      expect(subject.getDrawingLengthUnit()).toBe("m");
      expect(subject.getDrawingCountUnit()).toBe("each");
    });
  });
});
