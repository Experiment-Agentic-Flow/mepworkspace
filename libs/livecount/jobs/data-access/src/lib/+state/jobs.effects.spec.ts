import { TestBed } from '@angular/core/testing';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import { LivecountJobsEffects } from './jobs.effects';

describe('JobsEffects', () => {
  let actions$: Observable<any>;
  let mepToastService: MepToastService;
  let translocoService: TranslocoService;

  beforeEach(() => {
    mepToastService = MockService(MepToastService);
    jest.spyOn(mepToastService, 'success').mockImplementation();

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key) => key);

    TestBed.configureTestingModule({
      providers: [
        LivecountJobsEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: MepToastService, useValue: mepToastService },
        { provide: TranslocoService, useValue: translocoService },
      ],
    });
  });

  describe('editEstimateToastMessage$', () => {
    it('should display a toast message when updateSelectedEstimateSuccess action is dispatched with showSuccessToast set to true', () => {
      const action = EstimateActions.updateSelectedEstimateSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: 'project-id-1',
          projectName: 'Not Invited to Project',
          hasAccessToProject: false,
        } as Estimate,
        showSuccessToast: true,
      });
      actions$ = hot('-a', { a: action });

      const subject = TestBed.inject(LivecountJobsEffects);

      expect(subject.editEstimateToastMessage$).toSatisfyOnFlush(() => {
        expect(translocoService.translate).toHaveBeenCalledWith('mepEstimates.estimates.editEstimateStatus');
        expect(mepToastService.success).toHaveBeenCalledWith('mepEstimates.estimates.editEstimateStatus');
      });
    });
    it('should not display a toast message when updateSelectedEstimateSuccess action is dispatched with showSuccessToast set to false', () => {
      const action = EstimateActions.updateSelectedEstimateSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: 'project-id-1',
          projectName: 'Not Invited to Project',
          hasAccessToProject: false,
        } as Estimate,
        showSuccessToast: false,
      });
      actions$ = hot('-a', { a: action });

      const subject = TestBed.inject(LivecountJobsEffects);

      expect(subject.editEstimateToastMessage$).toSatisfyOnFlush(() => {
        expect(translocoService.translate).not.toHaveBeenCalled();
        expect(mepToastService.success).not.toHaveBeenCalled();
      });
    });
  });
});
