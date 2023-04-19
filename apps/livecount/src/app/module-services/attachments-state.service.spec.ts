import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AttachmentsStateService } from './attachments-state.service';
import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('AttachmentsStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AttachmentsStateService,
        { provide: MepAuthenticateFacade, useFactory: () => MockService(MepAuthenticateFacade) },
        { provide: EstimatesFacade, useFactory: () => MockService(EstimatesFacade) },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade) },
      ],
    });
  });

  it(`should set the access token`, () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const expected = 'testAccessToken';
    mepAuthenticateFacade.token$ = of(expected);

    const subject = TestBed.inject(AttachmentsStateService);

    const result = [];
    subject.accessToken$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it(`should set the connect project`, () => {
    const projectsFacade: ProjectsFacade = TestBed.inject(ProjectsFacade);
    const expected = { id: 'testProject', name: 'testProject', rootId: 'testProjectRoot' };
    projectsFacade.selectedProject$ = of(expected);

    const subject = TestBed.inject(AttachmentsStateService);

    const result = [];
    subject.connectProject$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it(`should call clearSelectedEstimate on the estimate facade`, () => {
    const subject = TestBed.inject(AttachmentsStateService);
    const estimatesFacade = TestBed.inject(EstimatesFacade);

    const clearSelectedEstimateSpy = spyOn(estimatesFacade, 'clearSelectedEstimate');

    subject.clearSelectedEstimate();

    expect(clearSelectedEstimateSpy).toHaveBeenCalled();
  });
});
