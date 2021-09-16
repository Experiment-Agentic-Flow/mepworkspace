import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimatesStateService } from './estimates-state.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { of } from 'rxjs';

describe('SharedDrawingsStateService', () => {
  const licenseFacade = {} as LicenseFacade;
  const mepAuthenticateFacade = {} as MepAuthenticateFacade;
  const applicationSettingsFacade = {companySettings$: of()} as ApplicationSettingsFacade;
  const drawingsFacade = {} as DrawingsFacade;

  let subject;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EstimatesStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
      ],
    });
    subject = TestBed.inject(EstimatesStateService);
  });

  it('should be defined', () => {
    expect(subject).toBeDefined();
  });
});
