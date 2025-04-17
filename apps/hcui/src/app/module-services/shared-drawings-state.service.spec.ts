import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { take } from 'rxjs';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('SharedDrawingsStateService', () => {
  let takeoffOrchestratorFacade : TakeoffOrchestratorFacade ;

  beforeEach(() => {
    takeoffOrchestratorFacade = MockService(TakeoffOrchestratorFacade);
    spyOnAllFunctions(takeoffOrchestratorFacade);


    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacade}
      ],
    });
  });

  it('Should call annotationsFacade.updateEstimateItemsScale ', () => {
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333;
    subject.updateEstimateItemsScale('ScaleId', scaleMultiplierRatio);

    expect(takeoffOrchestratorFacade.updateScale).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });
  
  describe('enableTrimbleConnectProjects$', () => {
    it(`should return true`, (done) => {
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(true);
        done();
      });
    });
  });
});
