import { TestBed } from '@angular/core/testing';
import { ProjectsService } from '@hcworkspace/shared/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject, throwError } from 'rxjs';
import { BomService } from '../services/bom.service';
import * as CxuiProjectsActions from './projects.actions';
import { CxuiProjectsEffects } from './projects.effects';
import { CxuiProjectsFacade } from './projects.facade';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: CxuiProjectsEffects;

  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };
    const cxuiProjectsFacadeStub = <any>{
      connectLicenseId$: of('LIC_123456'),
    };
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        CxuiProjectsEffects,
        { provide: ProjectsService, useFactory: () => MockService(ProjectsService) },
        { provide: BomService, useFactory: () => MockService(BomService) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: CxuiProjectsFacade, useFactory: () => cxuiProjectsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(CxuiProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(CxuiProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadBoms', () => {
    it('should fetch all boms and dispatch loadProjectsSuccess', () => {
      const service = TestBed.inject(BomService);
      const mockBom1 = {
        bomName: 'test BOM',
        bomDescription: 'Description of the test BOM',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: "id",
      };
      const mockBom2 = {
        bomName: 'BOM 1234',
        bomDescription: 'wonderful serenity',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'Caroline',
        lastUpdatedDate: new Date(),
        projectId: "id",
      };
      const expectedResult = [mockBom1, mockBom2];
      service.getBoms = jasmine.createSpy('getBomList').and.returnValue(of([mockBom1, mockBom2]));
      let result;
      effects.loadBoms$.subscribe((action) => (result = action));

      actions$.next(CxuiProjectsActions.loadBoms("id"));

      expect(service.getBoms).toHaveBeenCalledTimes(1);
      expect(result).toEqual(CxuiProjectsActions.loadBomsSuccess({ boms: expectedResult }));
    });

    it('should dispatch loadBomsFailure action when error is thrown from getBomList() on the service ', () => {
      const service = TestBed.inject(BomService);
      service.getBoms = jasmine.createSpy('getBomList').and.returnValue(throwError('error'));
      let result;
      effects.loadBoms$.subscribe((action) => (result = action));

      actions$.next(CxuiProjectsActions.loadBoms(""));

      expect(service.getBoms).toHaveBeenCalledTimes(1);
      expect(result).toEqual(CxuiProjectsActions.loadBomsFailure({ errorMessage: 'error' }));
    });
  });
});
