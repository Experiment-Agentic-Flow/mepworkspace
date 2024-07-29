import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { SxmobileProjectsEffects } from './projects.effects';
import { SxmobileProjectsFacade } from './projects.facade';
import { SxmobileProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { Paginated, ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';
import { HttpEventType, HttpResponse } from "@angular/common/http";

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SxmobileProjectsEffects;
  let service: SxmobileProjectsService;

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      managerName: 'Tom Green',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  beforeEach(() => {
    const sxmobileProjectsFacadeStub = {};
    actions$ = new ReplaySubject(1);

    const serviceStub: SxmobileProjectsService = <any>{
      getProjects() {
        return of([]);
      },
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SxmobileProjectsEffects,
        { provide: SxmobileProjectsFacade, useFactory: () => sxmobileProjectsFacadeStub },
        { provide: MOBILE_PROCUREMENT_BASE_URI, useFactory: () => 'http://mobile-procurement/v1' },
        { provide: SxmobileProjectsService, useFactory: () => serviceStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SxmobileProjectsEffects);
    service = TestBed.inject(SxmobileProjectsService);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SxmobileProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadProjects$', () => {
    it('should fetch all projects for the user and dispatch loadProjectsSuccess', () => {
      jest.spyOn(service, 'getProjects').mockReturnValue(of({body: { items: mockProjects }} as HttpResponse<Paginated<ProcurementProject>>));
      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }));

      expect(service.getProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        ProjectsActions.loadProjectsSuccess({ projects: { items: mockProjects } as Paginated<ProcurementProject> })
      );
    });


    it('should return 204(NoContent) response and dispatch loadProjectsSuccess action', () => {
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response
      };

      const mockProjectsResponse = {
        items: [],
        itemCount: 1,
        totalPages: 1,
        totalItems: 1,
        pageNumber: 1,
        pageSize: 100
      } as Paginated<ProcurementProject>;

      jest.spyOn(service, 'getProjects').mockReturnValue(of(response as HttpResponse<Paginated<ProcurementProject>>));

      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }));

      expect(service.getProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsSuccess({projects: mockProjectsResponse}));
    });

    it('should dispatch loadProjectsError action when error is thrown from getProjects on the service ', () => {
      jest.spyOn(service, 'getProjects').mockReturnValue(throwError('error'));
      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }));

      expect(service.getProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsFailure({ errorMessage: 'error' }));
    });
  });
});
