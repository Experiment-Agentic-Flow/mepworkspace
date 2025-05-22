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

describe('EcuiSharedEstimatesStateService', () => {
  let service: EcuiSharedEstimatesStateService;
  let annotationsFacade: AnnotationsFacade;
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

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    TestBed.configureTestingModule({
      providers: [
        provideMockStore({}),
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
});
