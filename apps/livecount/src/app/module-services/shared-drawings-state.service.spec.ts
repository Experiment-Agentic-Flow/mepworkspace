import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import '@hcworkspace/shared/testing/utilities/jest-extensions';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';
import { SharedDrawingsStateService } from './shared-drawings-state.service';

describe('SharedDrawingsStateService', () => {
  let exportService: ExportService;
  let projectsFacade: ProjectsFacade;
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let estimatesFacade: EstimatesFacade;

  const mepAuthenticateFacadeStub = <any>{
    userId$: of(),
    token$: of(),
    clearSession() {},
  };

  const featureFlagsApiStub = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: EMPTY,
      isMetric$: EMPTY,
    });
    spyOnAllFunctions(estimatesFacade);

    projectsFacade = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
    });
    spyOnAllFunctions(projectsFacade);

    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: EMPTY,
    });

    exportService = MockService(ExportService);
    spyOnAllFunctions(exportService);

    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: AnnotationsFacade, useValue: {} },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: ExportService, useValue: exportService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeStub },
        { provide: ProjectsFacade, useValue: projectsFacade },
      ],
    });
  });

  describe('canDeleteDrawing', () => {
    it('should pass for all drawingId', () => {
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

  describe('enableNewDrawingList$', () => {
    it('should return true by default', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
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

  it('should saveEstimate', () => {
    const subject = TestBed.inject(SharedDrawingsStateService);

    const estimate = <any>{};

    subject.saveEstimate(estimate);

    expect(estimatesFacade.editEstimate).toHaveBeenCalledWith(estimate);
  });

  it('should selectEstimate', () => {
    const subject = TestBed.inject(SharedDrawingsStateService);

    const id = 'id';

    subject.selectEstimate(id);

    expect(estimatesFacade.selectEstimate).toHaveBeenCalledWith(id);
  });

  it('should selectPhysicalDrawing', () => {
    const subject = TestBed.inject(SharedDrawingsStateService);

    const drawingId = 'drawingId';

    subject.selectPhysicalDrawing(drawingId);

    expect(estimatesFacade.selectPhysicalDrawing).toHaveBeenCalledWith(drawingId);
  });

  describe('enableTrimbleConnectProjects$', () => {
    [true, false].forEach((featureFlagValue) =>
      it(`should provide (${featureFlagValue}) based on feature flag`, () => {
        livecountConnectLicenseService.enableTrimbleConnectProjects$ = hot('a', {
          a: featureFlagValue,
        });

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
