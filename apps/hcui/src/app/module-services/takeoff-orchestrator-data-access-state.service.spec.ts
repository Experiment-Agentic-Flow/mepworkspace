import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { TakeoffOrchestratorDataAccessStateService } from './takeoff-orchestrator-data-access-state.service';

describe('TakeoffOrchestratorDataAccessStateService', () => {
  const licenseFacadeStub = <any>{
    featureDevRefactorTakeoff$: of(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorDataAccessStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffOrchestratorDataAccessStateService);
    expect(subject).toBeTruthy();
  });
});
