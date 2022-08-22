import { TestBed } from '@angular/core/testing';
import { ProjectsService } from '@hcworkspace/shared/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject, throwError } from 'rxjs';
import { BomService } from '../services/bom.service';
import * as projects-desktop-betaProjectsActions from './projects.actions';
import { projects-desktop-betaProjectsEffects } from './projects.effects';
import { projects-desktop-betaProjectsFacade } from './projects.facade';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: projects-desktop-betaProjectsEffects;

  beforeEach(() => {
    const translocoServiceStub: TranslocoService = {
      translate: () => {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    } as any;
    const projects-desktop-betaProjectsFacadeStub = {
      connectLicenseId$: of('LIC_123456'),
    } as any;
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        projects-desktop-betaProjectsEffects,
        { provide: ProjectsService, useFactory: () => MockService(ProjectsService) },
        { provide: BomService, useFactory: () => MockService(BomService) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: projects-desktop-betaProjectsFacade, useFactory: () => projects-desktop-betaProjectsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(projects-desktop-betaProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(projects-desktop-betaProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadBoms', () => {
    it('should fetch all BOMs and dispatch loadProjectsSuccess', () => {
      const service = TestBed.inject(BomService);
      const mockBom1 = {
        id: '1',
        name: 'test BOM',
        description: 'Description of the test BOM',
        applicationName: 'MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: 'id',
      };
      const mockBom2 = {
        id: '2',
        name: 'BOM 1234',
        description: 'wonderful serenity',
        applicationName: 'MEP',
        createDate: new Date(),
        createdBy: 'Caroline',
        lastUpdatedDate: new Date(),
        projectId: 'id',
      };
      const expectedResult = [mockBom1, mockBom2];
      service.getBoms = jasmine.createSpy('getBomList').and.returnValue(of([mockBom1, mockBom2]));
      let result;
      effects.loadBoms$.subscribe((action) => (result = action));

      actions$.next(projects-desktop-betaProjectsActions.loadBoms('id'));

      expect(service.getBoms).toHaveBeenCalledTimes(1);
      expect(result).toEqual(projects-desktop-betaProjectsActions.loadBomsSuccess({ boms: expectedResult }));
    });

    it('should dispatch loadBomsFailure action when error is thrown from getBomList() on the service ', () => {
      const service = TestBed.inject(BomService);
      service.getBoms = jasmine.createSpy('getBomList').and.returnValue(throwError('error'));
      spyOn<any>(console, 'error');
      let result;
      effects.loadBoms$.subscribe((action) => (result = action));

      actions$.next(projects-desktop-betaProjectsActions.loadBoms(''));

      expect(service.getBoms).toHaveBeenCalledTimes(1);
      expect(result).toEqual(projects-desktop-betaProjectsActions.loadBomsFailure({ errorMessage: 'error' }));
    });
  });
});
