import { HttpEventType } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ProfilesService, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject, throwError } from 'rxjs';
import { BomService } from '../services/bom.service';
import { DistributorIntegrationService } from '../services/distributor-integration.service';
import * as SxuiProjectsActions from './projects.actions';
import { SxuiProjectsEffects } from './projects.effects';
import { SxuiProjectsFacade } from './projects.facade';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { BomModel, ErpProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { ContractorIntegrationService } from '../services/contractor-integration.service';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SxuiProjectsEffects;
  let mockBom1, mockBom2: BomModel;
  let mockErpProjectsResponse: Paginated<ErpProjectResponse>;

  beforeEach(() => {
    mockBom1 = {
      id: '1',
      name: 'test BOM',
      description: 'Description of the test BOM',
      applicationName: 'MEP',
      createDate: new Date(),
      createdBy: 'John',
      lastUpdatedDate: new Date(),
      projectId: 'id',
    } as BomModel;

    mockBom2 = {
      id: '2',
      name: 'BOM 1234',
      description: 'wonderful serenity',
      applicationName: 'MEP',
      createDate: new Date(),
      createdBy: 'Caroline',
      lastUpdatedDate: new Date(),
      projectId: 'id',
    } as BomModel;

    mockErpProjectsResponse = {
      itemCount: 2,
      items: [
        {
          id: 'erpProjectId-1',
          name: 'erpProjectName-1',
          erpJobCode: 'erpProjectCode-1'
        },
        {
          id: 'erpProjectId-2',
          name: 'erpProjectName-2',
          erpJobCode: 'erpProjectCode-2'
        }
    ] as ErpProjectResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1
    } as Paginated<ErpProjectResponse>;

    const translocoServiceStub: TranslocoService = {
      translate: () => {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    } as any;
    const sxuiProjectsFacadeStub = {
      connectLicenseId$: of('LIC_123456'),
    } as any;
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SxuiProjectsEffects,
        { provide: ProjectsService, useFactory: () => MockService(ProjectsService) },
        { provide: ProfilesService, useFactory: () => MockService(ProfilesService) },
        { provide: BomService, useFactory: () => MockService(BomService) },
        { provide: DistributorIntegrationService, useFactory: () => MockService(DistributorIntegrationService) },
        { provide: ContractorIntegrationService, useFactory: () => MockService(ContractorIntegrationService) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SxuiProjectsFacade, useFactory: () => sxuiProjectsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SxuiProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SxuiProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadBoms', () => {
    it('should fetch all BOMs and dispatch loadProjectsSuccess', () => {
      const service = TestBed.inject(BomService);

      const expectedResult = [mockBom1, mockBom2];
      service.getBoms = jasmine.createSpy('getBomList').and.returnValue(of([mockBom1, mockBom2]));
      let result;
      effects.loadBoms$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadBoms('id'));

      expect(service.getBoms).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadBomsSuccess({ boms: expectedResult }));
    });

    it('should dispatch loadBomsFailure action when error is thrown from getBomList() on the service ', () => {
      const service = TestBed.inject(BomService);
      service.getBoms = jasmine.createSpy('getBomList').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');
      let result;
      effects.loadBoms$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadBoms(''));

      expect(service.getBoms).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadBomsFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadErpRegistrations', () => {
    it('should return 200(OK) response and dispatch loadErpRegistrationsSuccess action', () => {
      const service = TestBed.inject(DistributorIntegrationService);
      const response = {
        status: 200,
        statusText: 'OK',
        ok: true,
        type: HttpEventType.Response
      };

      service.getErpRegistrations = jasmine.createSpy('getErpRegistrations').and.returnValue(of(response));
      let result;
      effects.loadErpRegistrations$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpRegistrations('distributorId', 'queryType'));

      expect(service.getErpRegistrations).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadErpRegistrationsSuccess());
    });

    it('should return 204(NoContent) response and dispatch loadErpRegistrationsFailure action', () => {
      const service = TestBed.inject(DistributorIntegrationService);
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response
      };

      service.getErpRegistrations = jasmine.createSpy('getErpRegistrations').and.returnValue(of(response));
      let result;
      effects.loadErpRegistrations$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpRegistrations('distributorId', 'queryType'));

      expect(service.getErpRegistrations).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadErpRegistrationsFailure({ errorMessage: 'No ErpRegistrations were found' }));
    });

    it('should dispatch loadErpRegistrationsFailure action when error is thrown from getErpRegistrations() on the service', () => {
      const errorMessage = 'No ErpRegistrations were found';
      const service = TestBed.inject(DistributorIntegrationService);
      service.getErpRegistrations = jasmine.createSpy('getErpRegistrations').and.returnValue(throwError(errorMessage));
      spyOn<any>(console, 'error');

      let result;
      effects.loadErpRegistrations$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpRegistrations('distributorId', 'queryType'));

      expect(service.getErpRegistrations).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadErpRegistrationsFailure({ errorMessage: errorMessage }));
    });
  });

  describe('loadBom', () => {
    it('should GET BOM and dispatch loadBomSuccess action', () => {
      const service = TestBed.inject(BomService);

      const expectedResult = mockBom1;
      service.getBom = jasmine.createSpy('getBom').and.returnValue(of(mockBom1));
      let result;
      effects.loadBom$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadBom({ bomId: '1' }));

      expect(service.getBom).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadBomSuccess({ bom: expectedResult }));
    });

    it('should dispatch loadBomFailure action when error is thrown from getBom on the service ', () => {
      const service = TestBed.inject(BomService);
      service.getBom = jasmine.createSpy('getBom').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');
      let result;
      effects.loadBom$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadBom({ bomId: '1' }));

      expect(service.getBom).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadBomFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadErpProjects', () => {
    it('should GET erpProjects and dispatch loadErpProjectsSuccess action', () => {
      const service = TestBed.inject(ContractorIntegrationService);

      const expectedResult = mockErpProjectsResponse;
      service.getErpProjects = jasmine.createSpy('getErpProjects').and.returnValue(of(mockErpProjectsResponse));

      let result;
      effects.loadErpProjects$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpProjects({ pageNumber: 1, pageSize: 2 }));

      expect(service.getErpProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadErpProjectsSuccess({ erpProjects: expectedResult }));
    });

    it('should dispatch loadErpProjectsFailure action when error is thrown from getErpProjects on the service ', () => {
      const service = TestBed.inject(ContractorIntegrationService);
      service.getErpProjects = jasmine.createSpy('getErpProjects').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');

      let result;
      effects.loadErpProjects$.subscribe((action) => (result = action));

      actions$.next(SxuiProjectsActions.loadErpProjects({ pageNumber: 1, pageSize: 2 }));

      expect(service.getErpProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SxuiProjectsActions.loadErpProjectsFailure({ errorMessage: 'error' }));
    });
  });
});
