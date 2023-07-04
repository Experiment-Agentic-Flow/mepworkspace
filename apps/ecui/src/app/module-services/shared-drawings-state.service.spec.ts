import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TakeoffService } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsDataAccessConfig } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { hot } from 'jasmine-marbles/es6';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';

describe('SharedDrawingsStateService', () => {
  let exportService: ExportService;
  let projectsFacade: ProjectsFacade;

  const licenseFacadeStub = <any>{
    featureFlagData$: of(),
  };

  const mepAuthenticateFacadeStub = <any>{
    userId$: of(),
    token$: of(),
  };

  const estimatesFacadeStub = <any>{
    get selectedEstimateId$() {
      return EMPTY;
    },
    get seletedEstimate$() {
      return EMPTY;
    },
    get allEstimates$() {
      return of([]);
    },
    isMetric$: of(),
  };

  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  const routerStub = <any>{
    getCurrentNavigation() {
      return {
        extractedUrl: {
          queryParams: {
            estimateId: 'Estimate Id 1',
          },
        },
      };
    },
  };

  beforeEach(() => {
    projectsFacade = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
      getProject: () => {},
    });
    spyOnAllFunctions(projectsFacade);

    exportService = MockService(ExportService);
    spyOnAllFunctions(exportService);

    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: TakeoffService, useValue: {} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: AnnotationsFacade, useValue: {} },
        { provide: GraphicalTakeoffFacade, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
        { provide: ExportService, useValue: exportService },
        { provide: Router, useFactory: () => routerStub },
        { provide: ProjectsFacade, useValue: projectsFacade },
      ],
    });
  });

  describe('canDeleteDrawing', () => {
    it('should pass for all drawingid', () => {
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.canDeleteDrawing('drawing-id').subscribe();

      expect(subject.canDeleteDrawing).toBeTruthy();
    });
  });

  describe('multiSelection and reOrdering', () => {
    it('enableMultiSelection$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableMultiSelection$ = of(true);

      subject.enableMultiSelection$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    it('enableMultiSelection$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableMultiSelection$ = of(false);

      subject.enableMultiSelection$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(false);
    });

    it('enableReordering$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$ = of(true);

      subject.enableReordering$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    it('enableReordering$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$ = of(false);

      subject.enableReordering$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(false);
    });
  });

  it('Should call annotationsFacade.updateAnnotationsScale ', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.updateAnnotationsScale = () => {};

    const updateAnnotationsScaleSpy = spyOn(annotationsFacadeStub, 'updateAnnotationsScale');
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333;
    subject.updateAnnotationsScale('ScaleId', scaleMultiplierRatio);

    expect(updateAnnotationsScaleSpy).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });

  it('Should call annotationsFacade.updateEstimateItemsScale ', () => {
    const graphicalTakeoffFacadeStub = TestBed.inject(GraphicalTakeoffFacade) as GraphicalTakeoffFacade;
    graphicalTakeoffFacadeStub.updateScale = () => {};

    const updateEstimateItmesSpy = spyOn(graphicalTakeoffFacadeStub, 'updateScale');
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333;
    subject.updateEstimateItemsScale('ScaleId', scaleMultiplierRatio);

    expect(updateEstimateItmesSpy).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });

  it('should clear auth session when we call clearSession()', () => {
    const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacadeStub.clearSession = () => {};

    const clearSessionSpy = spyOn(mepAuthenticateFacadeStub, 'clearSession');
    const subject = TestBed.inject(SharedDrawingsStateService);

    subject.clearSession();

    expect(clearSessionSpy).toHaveBeenCalled();
  });

  it('accessToken$ should return auth access token', () => {
    const result = [];
    const testToken = 'test-token';
    const subject = TestBed.inject(SharedDrawingsStateService);
    subject.accessToken$ = of(testToken);

    subject.accessToken$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(testToken);
  });

  it('should assign selected estimate based on current navigation estimate id ', () => {
    let estimate = new MEPEstimateDto();
    estimate.id = 'Estimate Id 1';

    spyOnProperty(TestBed.inject(EstimatesFacade), 'allEstimates$', 'get').and.returnValue(of([estimate]));

    const estimateIdEmits = [];
    const estimateEmits = [];
    const subject = TestBed.inject(SharedDrawingsStateService);
    subject.selectedEstimateId$.subscribe((id) => estimateIdEmits.push(id));
    subject.selectedEstimate$.subscribe((estimate) => estimateEmits.push(estimate));

    expect(estimateIdEmits[0]).toEqual(estimate.id);
    expect(estimateEmits[0]).toEqual(estimate);
  });

  it('should assign selected estimate from estimates store if current navigation is undefined', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue(null);

    let estimate = new MEPEstimateDto();
    estimate.id = 'Estimate Id 1';

    spyOnProperty(TestBed.inject(EstimatesFacade), 'selectedEstimateId$', 'get').and.returnValue(of(estimate.id));
    spyOnProperty(TestBed.inject(EstimatesFacade), 'seletedEstimate$', 'get').and.returnValue(of(estimate));

    const estimateIdEmits = [];
    const estimateEmits = [];
    const subject = TestBed.inject(SharedDrawingsStateService);
    subject.selectedEstimateId$.subscribe((id) => estimateIdEmits.push(id));
    subject.selectedEstimate$.subscribe((estimate) => estimateEmits.push(estimate));

    expect(estimateIdEmits[0]).toEqual(estimate.id);
    expect(estimateEmits[0]).toEqual(estimate);
  });

  describe('setProjectOnEstimateRoute', () => {
    [null, 'set-project'].forEach((value) => {
      it(`should return ${value} if ${value ? 'has' : 'has NOT'} redirect route to set project page`, () => {
        const subject = TestBed.inject(SharedDrawingsStateService);
        subject.setProjectOnEstimateRoute = value;

        expect(subject.setProjectOnEstimateRoute).toEqual(value);
      });
    });
  });

  describe('enableOrganizeDrawings$', () => {
    [true, false].forEach((featureFlagValue) =>
      it(`should provide (${featureFlagValue}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_OrganizeDrawings: featureFlagValue } });
        environment.features.organizeDrawings = false;

        const subject = TestBed.inject(SharedDrawingsStateService);

        expect(subject.enableOrganizeDrawings$).toBeObservable(hot('a', { a: featureFlagValue }));
      })
    );
  });

  describe('enableTrimbleConnectProjects$', () => {
    [true, false].forEach((featureFlagValue) =>
      it(`should provide (${featureFlagValue}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureFlagData$ = hot('a', { a: { LC_TrimbleConnectProjects: featureFlagValue } });

        const subject = TestBed.inject(SharedDrawingsStateService);

        expect(subject.enableTrimbleConnectProjects$).toBeObservable(hot('a', { a: featureFlagValue }));
      })
    );
  });

  describe('getProject()', () => {
    it('should get and select the project', () => {
      const projectId = 'projectId';
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.getProject(projectId);

      expect(projectsFacade.getProject).toHaveBeenCalledOnceWith(projectId);
    });
  });

  describe('getFilesAndFolders()', () => {
    it('should get the files and folders', () => {
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.getFilesAndFolders();

      expect(projectsFacade.getFilesAndFolders).toHaveBeenCalled();
    });
  });
});
