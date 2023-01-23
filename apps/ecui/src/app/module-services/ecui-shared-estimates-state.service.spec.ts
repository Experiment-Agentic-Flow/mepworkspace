import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { EcuiSharedEstimatesStateService } from './ecui-shared-estimates-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

describe('EcuiSharedEstimatesStateService', () => {
  let service: EcuiSharedEstimatesStateService;

  const annotationsFacadeStub = <any>{
    clearSelectedAnnotationGroup() {},
    unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {},
  };

  const sharedUserSettingsFacadeStub = <any>{
    saveUserSettings(settings) {},
  };

  const sharedGraphicalTakeoffSettingsStateServiceStub = <any>{
    userSettings$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({}),
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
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
        const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
        const facadeSpy = spyOn(annotationsFacadeStub, 'clearSelectedAnnotationGroup');
        const subject = TestBed.inject(EcuiSharedEstimatesStateService);
  
        subject.clearSelectedAnnotationGroup();
  
        expect(facadeSpy).toHaveBeenCalled();
      });

    it('should call the unlinkTakeoffs on the AnnotationsFacade when unlinkTakeoffs is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      const facadeSpy = spyOn(annotationsFacadeStub, 'unlinkTakeoffs');
      const subject = TestBed.inject(EcuiSharedEstimatesStateService);

      subject.unlinkTakeoffs([{ takeoffId: '1' }]);

      expect(facadeSpy).toHaveBeenCalledWith(<UnlinkTakeoffId[]>[{ takeoffId: '1' }]);
    });
  });
});
