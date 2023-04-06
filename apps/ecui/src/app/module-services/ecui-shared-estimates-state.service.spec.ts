import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { EcuiSharedEstimatesStateService } from './ecui-shared-estimates-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { MockService } from 'ng-mocks';

describe('EcuiSharedEstimatesStateService', () => {
  let service: EcuiSharedEstimatesStateService;

  let annotationsFacade: AnnotationsFacade;

  const sharedUserSettingsFacadeStub = <any>{
    saveUserSettings(settings) {},
  };

  const sharedGraphicalTakeoffSettingsStateServiceStub = <any>{
    userSettings$: of(),
  };

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    TestBed.configureTestingModule({
      providers: [
        provideMockStore({}),
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: SharedUserSettingsFacade, userFactory: () => sharedUserSettingsFacadeStub },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useFactory: () => sharedGraphicalTakeoffSettingsStateServiceStub,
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
