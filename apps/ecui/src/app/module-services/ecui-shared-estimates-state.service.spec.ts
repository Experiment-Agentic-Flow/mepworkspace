import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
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
  let sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade;

  const sharedUserSettingsFacadeStub = <any>{
    saveUserSettings(settings) {},
  };

  const sharedGraphicalTakeoffSettingsStateServiceStub = <any>{
    userSettings$: of(),
  };

  let sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi;

  sharedGraphicalTakeoffSettingsApi = MockService(SharedGraphicalTakeoffSettingsApi, {
    get graphicalTakeoffSettings$() {
      return of();
    },
    get graphicalTakeoffSettings() {
      return signal({});
    },
  });
  spyOnAllFunctions(sharedGraphicalTakeoffSettingsApi);

  beforeEach(() => {
    sharedGraphicalTakeoffSettingsFacade = MockService(SharedGraphicalTakeoffSettingsFacade, {
      graphicalTakeoffSettings$: of({} as any),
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
          provide: SharedGraphicalTakeoffSettingsApi,
          useValue: sharedGraphicalTakeoffSettingsApi,
        },
      ],
    });
    service = TestBed.inject(EcuiSharedEstimatesStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('AnnotationsFacade', () => {
    it('should call the clearSelectedAnnotationGroup on the AnnotationsFacade when clearSelectedAnnotationGroup is called', () => {
      service.clearSelectedAnnotationGroup();

      expect(annotationsFacade.clearSelectedAnnotations).toHaveBeenCalled();
    });

    it('should call the unlinkTakeoffs on the AnnotationsFacade when unlinkTakeoffs is called', () => {
      service.unlinkTakeoffs([{ takeoffId: '1' }]);

      expect(annotationsFacade.unlinkTakeoffs).toHaveBeenCalledWith(<UnlinkTakeoffId[]>[{ takeoffId: '1' }]);
    });
  });

  describe('EstimatesFacade', () => {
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
