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
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;

  const sharedUserSettingsFacadeStub = <any>{
    saveUserSettings(settings) {},
  };

  beforeEach(() => {
    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      get userCompanySettings$() {
        return of();
      },
      get userCompanySettings() {
        return signal({});
      },
    });

    sharedUserCompanySettingsFacade = MockService(SharedUserCompanySettingsFacade, {
      userCompanySettings$: of({} as any),
    });

    estimatesFacade = MockService(EstimatesFacade, {
      get selectedEstimateMeasurementSystem$() {
        return of(MeasurementSystem.UsScale);
      },
    });

    annotationsFacade = MockService(AnnotationsFacade);
    jest.spyOn(annotationsFacade, 'clearSelectedAnnotations');
    jest.spyOn(annotationsFacade, 'unlinkTakeoffs');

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
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('clearSelectedAnnotationGroup', () => {
    it('should call clearSelectedAnnotations on AnnotationsFacade when clearSelectedAnnotationGroup is called', () => {
      service.clearSelectedAnnotationGroup();

      expect(annotationsFacade.clearSelectedAnnotations).toHaveBeenCalledTimes(1);
    });
  });

  describe('unlinkTakeoffs', () => {
    it('should call unlinkTakeoffs on AnnotationsFacade with the provided takeoff ids when unlinkTakeoffs is called', () => {
      const unlinkIds: UnlinkTakeoffId[] = [{ takeoffId: '1' }];

      service.unlinkTakeoffs(unlinkIds);

      expect(annotationsFacade.unlinkTakeoffs).toHaveBeenCalledWith(unlinkIds);
    });
  });

  describe('drawing unit labels', () => {
    it('should return US imperial unit labels and set isMetricAnnotations to false when measurement system is UsScale', () => {
      expect(service.isMetricAnnotations).toBe(false);
      expect(service.getDrawingAreaUnit()).toBe('sqft');
      expect(service.getDrawingLengthUnit()).toBe('ft');
      expect(service.getDrawingCountUnit()).toBe('each');
    });

    it('should return metric unit labels when isMetricAnnotations is set to true', () => {
      service.isMetricAnnotations = true;

      expect(service.getDrawingAreaUnit()).toBe('m2');
      expect(service.getDrawingLengthUnit()).toBe('m');
      expect(service.getDrawingCountUnit()).toBe('each');
    });
  });
});
