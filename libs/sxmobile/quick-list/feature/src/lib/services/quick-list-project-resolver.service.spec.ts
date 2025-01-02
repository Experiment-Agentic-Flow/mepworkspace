import { TestBed } from '@angular/core/testing';
import { QuickListProjectResolverService } from './quick-list-project-resolver.service';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { ProjectsService } from '@hcworkspace/sxmobile/projects/feature';
import { of, Subject } from 'rxjs';
import { ActivatedRouteSnapshot } from '@angular/router';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';

describe('QuickListProjectResolverService', () => {
  let service: QuickListProjectResolverService;
  let actions$: Subject<any>;

  const mockProject: ProcurementProject = {
    id: '1',
    projectName: 'Westminster Building',
    managerName: 'Tom Green',
    formattedAddress: '123 A St. Beverly Hills, CA 90210',
    createdAt: new Date('01 July 2001').toDateString(),
    startDate: new Date('17 July 2001').toDateString(),
  };

  const route = new ActivatedRouteSnapshot();
  route.params = { projectId: '123' };

  const storeStub = {
    dispatch() {},
  };

  const projectListsServiceStub = {
    loadProjectByIdSuccess: () => {
      return of();
    },
    getProjectById: jest.fn(),
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      providers: [
        QuickListProjectResolverService,
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
        { provide: ProjectsService, useFactory: () => projectListsServiceStub },
      ],
    });
    service = TestBed.inject(QuickListProjectResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide true on action loadProjectByIdSuccess', () => {
    const service = TestBed.inject(QuickListProjectResolverService);
    const emits = [];
    service.resolve(route).subscribe((hasOrphans) => emits.push(hasOrphans));
    service.resolve(route).subscribe((hasOrphans) => emits.push(hasOrphans));
    actions$.next(SxmobileProjectsActions.loadProjectByIdSuccess({ project: mockProject }));
    expect(emits[0]).toEqual(true);
  });

  it('should provide false on action loadProjectByIdFailure', () => {
    const service = TestBed.inject(QuickListProjectResolverService);
    const emits = [];
    service.resolve(route).subscribe((hasOrphans) => emits.push(hasOrphans));
    service.resolve(route).subscribe((hasOrphans) => emits.push(hasOrphans));
    actions$.next(SxmobileProjectsActions.loadProjectByIdFailure({ errorMessage: '' }));
    expect(emits[0]).toEqual(false);
  });
});
