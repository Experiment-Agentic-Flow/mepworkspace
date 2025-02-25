import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of, take } from 'rxjs';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('SharedDrawingsStateService', () => {
  let exportService: ExportService;
  let projectsFacade: ProjectsFacade;
  let takeoffOrchestratorFacade : TakeoffOrchestratorFacade ;
  let estimatesFacade: EstimatesFacade;

  const featureFlagsApiStub = <any>{
    featureFlagData$: of(),
  };

  const mepAuthenticateFacadeStub = <any>{
    userId$: of(),
    token$: of(),
  };

  estimatesFacade = MockService(EstimatesFacade, {
    selectedEstimateId$: of(),
    isMetric$: of(),
  });

  beforeEach(() => {
    projectsFacade = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
      getProject: () => {},
    });
    spyOnAllFunctions(projectsFacade);

    exportService = MockService(ExportService);
    spyOnAllFunctions(exportService);

    takeoffOrchestratorFacade = MockService(TakeoffOrchestratorFacade);
    spyOnAllFunctions(takeoffOrchestratorFacade);


    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: AnnotationsFacade, useValue: {} },
        { provide: GraphicalTakeoffFacade, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: ExportService, useValue: exportService },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacade}
      ],
    });
  });

  describe('saveEstimate()', () => {
    it('should call editEstimate', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      jest.spyOn(estimatesFacade, 'editEstimate');
      const estimate = {id: '1', name: 'Estimate 1'};
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.saveEstimate(<any>estimate);

      expect(estimatesFacade.editEstimate).toHaveBeenCalledWith(estimate);
    });
  });

  describe('selectEstimate()', () => {
    it('should call selectEstimate', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      jest.spyOn(estimatesFacade, 'selectEstimate');
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.selectEstimate('12346');

      expect(estimatesFacade.selectEstimate).toHaveBeenCalledWith('12346');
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

    const updateAnnotationsScaleSpy = jest.spyOn(annotationsFacadeStub, 'updateAnnotationsScale');
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333;
    subject.updateAnnotationsScale('ScaleId', scaleMultiplierRatio);

    expect(updateAnnotationsScaleSpy).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });

  it('Should call annotationsFacade.updateEstimateItemsScale ', () => {
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333;
    subject.updateEstimateItemsScale('ScaleId', scaleMultiplierRatio);

    expect(takeoffOrchestratorFacade.updateScale).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });

  it('should clear auth session when we call clearSession()', () => {
    const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacadeStub.clearSession = () => {};

    const clearSessionSpy = jest.spyOn(mepAuthenticateFacadeStub, 'clearSession');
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

  it('selectedEstimateId$ should return selected estimate id', () => {
    const emits = [];
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('Estimate Id 1');

    const subject = TestBed.inject(SharedDrawingsStateService);
    subject.selectedEstimateId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('Estimate Id 1');
  });

  describe('enableTrimbleConnectProjects$', () => {
    it(`should return true`, (done) => {
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(true);
        done();
      });
    });
  });

  describe('getProject()', () => {
    it('should get and select the project', () => {
      const projectId = 'projectId';
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.getProject(projectId);

      expect(projectsFacade.getProject).toHaveBeenCalledExactlyOnceWith(projectId);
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
