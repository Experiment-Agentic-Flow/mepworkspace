import { provideMockActions } from '@ngrx/effects/testing';
import { OrchestrationEffects } from './orchestration.effects';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { ProcurementProjectsService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { MockService } from 'ng-mocks';
import { BomModel } from '@hcworkspace/sxui/search/model';

describe('OrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };

    TestBed.configureTestingModule({
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: SxuiProjectsFacade, useFactory: () => MockService(SxuiProjectsFacade) },
        { provide: ProcurementProjectsService, useFactory: () => MockService(ProcurementProjectsService) },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(OrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('navigateToProjectLandingPage$', () => {
    it('should redirect to ./projects/{id} when the createProjectSuccess action is dispatched', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      const mockBom = {
        id: 'id-1',
        projectId: 'project-id',
        name: 'name',
        description: 'description',
        applicationName: 'application-name',
        createDate: new Date(),
        createdBy: 'createdBy',
        lastUpdatedDate: new Date(),
      } as BomModel;
      sxuiProjectsFacade.selectedBom$ = of(mockBom);
      const procurementProjectsService: ProcurementProjectsService = TestBed.inject(ProcurementProjectsService);
      spyOn(procurementProjectsService, 'assignProject').and.returnValue(of(true));
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const projectCreated: any = ProjectsActions.createProjectSuccess;
      projectCreated.payload = { id: 'test' };
      actions$ = hot('--a', { a: projectCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToProjectLandingPage$.subscribe();
      getTestScheduler().flush();
      expect(router.navigate).toHaveBeenCalledWith(['./projects/test'], { state: { waitForResolver: false } });
    });
  });
});
