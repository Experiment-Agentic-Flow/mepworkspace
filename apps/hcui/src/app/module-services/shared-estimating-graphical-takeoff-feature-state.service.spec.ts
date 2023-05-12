import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Count, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './shared-estimating-graphical-takeoff-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('SharedEstimatingGraphicalTakeoffFeatureStateService', () => {
  beforeEach(() => {
    const annotationsFacade = MockService(AnnotationsFacade);
    const autocountFacade = MockService(AutocountFacade);
    const drawingFacade = MockService(DrawingsFacade, {
      activeDrawingScale$: of(),
      drawingsListFilterText$: of(),
      selectedDrawing$: of(),
    });
    spyOnAllFunctions(drawingFacade);

    const estimatesFacade = MockService(EstimatesFacade);

    const layersFacade = MockService(LayersFacade);
    spyOnAllFunctions(layersFacade);

    const licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: of(),
    });

    const sharedGraphicalTakeoffSettingsStateService = MockService(SharedGraphicalTakeoffSettingsStateService, {
      userSettings$: of(),
    });

    const takeoffOrchestratorFacadeStub = <any>{
      get isLinkedSuccessfully$() {
        return EMPTY;
      },
      linkLineItemAnnotation() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: DrawingsFacade, useValue: drawingFacade },
        { provide: HcuiEstimatesFacade, useValue: estimatesFacade },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useValue: sharedGraphicalTakeoffSettingsStateService,
        },
        {
          provide: TakeoffOrchestratorFacade,
          useFactory: () => takeoffOrchestratorFacadeStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service).toBeTruthy();
  });

  describe('setScaleOnDrawing', () => {
    it('should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      service.setScaleOnDrawing(
        { id: 'ScaleId' } as Scale,
        { id: 'activeDrawId', scaleId: 'activeDrawScaleId' } as Drawing
      );

      expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(
        'activeDrawId',
        { id: 'ScaleId' } as Scale,
        'activeDrawScaleId'
      );
    });

    it('should not call drawingsFacade.editDrawingScale if scale is falsy and activeDrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade);
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      service.setScaleOnDrawing(undefined, { id: 'activeDrawId' } as Drawing);

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });
  });

  it('should call loadAllScales on the drawingsFacade', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    drawingFacadeStub.loadAllScales = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'loadAllScales');
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.loadAllScales();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalledOnceWith('test');
  });

  it('Should call canDeleteLinkedAnnotations to toBeFalsy', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    service.canDeleteLinkedAnnotations();

    expect(service.canDeleteLinkedAnnotations()).toBeTruthy();
  });

  describe('enableAddersElevation$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.addersElevation = false;
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });

        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

        expect(service.enableAddersElevation$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should call saveCalibratedDrawingScale on the drawingsFacade when saveCalibratedDrawingScale is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    drawingFacadeStub.saveCalibratedDrawingScale = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'saveCalibratedDrawingScale');
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.saveCalibratedDrawingScale(<any>{});

    expect(facadeSpy).toHaveBeenCalled();
  });

  describe('featureSaveOverlays$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_SaveOverlays: value } });
        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

        expect(service.featureSaveOverlays$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('autoRenameDrawingEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureDevAutoRenameDrawing$ = of(value);
        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        let result: boolean;
        service.autoRenameDrawingEnabled$.subscribe((res) => (result = res));
        expect(result).toEqual(value);
      })
    );
  });

  describe('AutocountFacade', () => {
    it('should call the setSelectedSearchId on the AutocountFacade when setSelectedSearchId is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'setSelectedSearchId');
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      service.setSelectedSearchId('searchId');

      expect(facadeSpy).toHaveBeenCalledWith('searchId');
    });

    it('should call the updateSelectedMatches on the AutocountFacade when updateSelectedMatches is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'updateSelectedMatches');
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      const selectedMatches: MatchSelection[] = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
      ];

      service.updateSelectedMatches(selectedMatches);

      expect(facadeSpy).toHaveBeenCalledWith(selectedMatches);
    });

    it('should call the updateCounts on the AutocountFacade when updateCounts is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'updateCounts');
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      const counts: Count[] = [];

      service.updateCounts('_test_', counts);

      expect(facadeSpy).toHaveBeenCalledWith('_test_', counts);
    });
  });

  it('should set selectedEstimate$ with then selectedEstimate$ from EstimatesFacade', () => {
    const estimate: Estimate = <any>{
      id: 'id',
      name: 'name',
    };
    const estimatesFacadeStub = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = of(estimate);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    const emit = [];
    service.selectedEstimate$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(estimate);
  });

  it('Should call update and updateCurrentAdderOrElevationValue drawing through the annotations facade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.updateCurrentAdderOrElevationValue(123);

    expect(annotationsFacade.updateCurrentAdderOrElevationValue).toHaveBeenCalledOnceWith(123);
  });

  it('should set currentAdderOrElevationValue$ with the currentAdderOrElevationValue$ from the AnnotationsFacade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.currentAdderOrElevationValue$ = of(456);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    const emit = [];
    service.currentAdderOrElevationValue$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(456);
  });

  it('should set drawingsListFilterText$ with the drawingsListFilterText$ from DrawingFacade', (done) => {
    const searchText = 'searchText';
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.drawingsListFilterText$ = of(searchText);
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.drawingsListFilterText$.subscribe((text) => {
      expect(text).toEqual(searchText);
      done();
    });
  });

  describe('setDrawingsListFilterText', () => {
    it('should call setDrawingsListFilterText from DrawingsFacade', () => {
      const searchText = 'searchText';
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.setDrawingsListFilterText(searchText);

      expect(drawingsFacade.setDrawingsListFilterText).toHaveBeenCalledOnceWith(searchText);
    });
  });

  describe('Swap Drawings', () => {
    it('should call drawingsFacade.swapDrawings', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.swapDrawings('orig_id_1234', 'rev_id_1234', 'new Original name', {
        a: 1,
        b: 2,
        c: 3,
        d: 4,
        tx: 5,
        ty: 6,
      });

      expect(drawingFacade.swapDrawings).toHaveBeenCalledWith('orig_id_1234', 'rev_id_1234', 'new Original name', {
        a: 1,
        b: 2,
        c: 3,
        d: 4,
        tx: 5,
        ty: 6,
      });
    });
  });

  describe('saveDrawingOverlay', () => {
    it('should call saveDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.saveDrawingOverlay(overlayMock, true);

      expect(drawingsFacade.saveDrawingOverlay).toHaveBeenCalledOnceWith(overlayMock, true);
    });
  });

  describe('replaceDrawingOverlay', () => {
    it('should call replaceDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.replaceDrawingOverlay(overlayMock);

      expect(drawingsFacade.replaceDrawingOverlay).toHaveBeenCalled();
    });
  });

  describe('getDrawingOverlays', () => {
    it('should call getDrawingOverlays from DrawingsFacade', () => {
      const estimateId = 'estimateId';
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingOverlays$ = of([overlayMock]);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.getDrawingOverlays(estimateId);

      expect(drawingsFacade.getDrawingOverlays).toHaveBeenCalled();
    });
  });

  describe('deleteDrawingOverlay', () => {
    it('should call deleteDrawingOverlay from DrawingsFacade', () => {
      const estimateId = 'estimateId';
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingOverlays$ = of([overlayMock]);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.deleteDrawingOverlay(estimateId);

      expect(drawingsFacade.deleteDrawingOverlay).toHaveBeenCalled();
    });
  });

  describe('downloadDrawingOverlay', () => {
    it('should call downloadDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.downloadDrawingOverlay(overlayMock);

      expect(drawingsFacade.downloadDrawingOverlay).toHaveBeenCalledWith(overlayMock);
    });
  });

  describe('downloadMultipleDrawingOverlays', () => {
    it('should call downloadMultipleDrawingOverlays from DrawingsFacade', () => {
      const overlaysMock = [
        { name: 'Test Overlay', estimateId: 'estimateId' },
        { name: 'Test Overlay 2', estimateId: 'estimateId' },
      ] as DrawingOverlay[];

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.downloadMultipleDrawingOverlays(overlaysMock);

      expect(drawingsFacade.downloadMultipleDrawingOverlays).toHaveBeenCalledWith(overlaysMock);
    });
  });

  describe('isDownloadDrawingOverlayInProgress$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on the drawing state value`, () => {
        const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
        drawingFacadeStub.isDownloadDrawingOverlayInProgress$ = hot('a', { a: value });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.isDownloadDrawingOverlayInProgress$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  [true, false].forEach((testcase) => {
    it('should set isLinkedSuccessfully$', () => {
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
      spyOnProperty(takeoffOrchestratorFacade, 'isLinkedSuccessfully$').and.returnValue(of(testcase));
      const subject: SharedEstimatingGraphicalTakeoffFeatureStateService = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      const emit = [];
      subject.isLinkedSuccessfully$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  it('should call linkLineItemAnnotation on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'linkLineItemAnnotation');
    const linkInformation = {
      estimateLineItemId: 'eliId1',
      estimateId: 'estId1',
      annotationGroupId: 'annotationGroupId1',
      count: 3,
      length: 0
    };

    const service: SharedEstimatingGraphicalTakeoffFeatureStateService = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    service.linkLineItemAnnotation(linkInformation);

    expect(takeoffOrchestratorFacade.linkLineItemAnnotation).toHaveBeenCalledWith(linkInformation);
  });

  describe('getGroupQuantities()', () => {
    [true, false].forEach((includePendingRun) => {
      it('should call getGroupQuantities on the AnnotationQuantityProcessor', () => {
        const annotationQuantityProcessor: AnnotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
        spyOn(annotationQuantityProcessor, 'getGroupQuantities');
        const annotationGroup: AnnotationGroup = <any>{
          annotations: [{ id: 'id' }],
        };

        const service: SharedEstimatingGraphicalTakeoffFeatureStateService = TestBed.inject(
          SharedEstimatingGraphicalTakeoffFeatureStateService
        );
        service.getGroupQuantities(annotationGroup, includePendingRun);

        expect(annotationQuantityProcessor.getGroupQuantities).toHaveBeenCalledOnceWith(
          annotationGroup,
          includePendingRun
        );
      });
    });

    it('should call getGroupQuantities on the AnnotationQuantityProcessor with the default value for includePendingRun', () => {
      const annotationQuantityProcessor: AnnotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
      spyOn(annotationQuantityProcessor, 'getGroupQuantities');
      const annotationGroup: AnnotationGroup = <any>{
        annotations: [{ id: 'id' }],
      };

      const service: SharedEstimatingGraphicalTakeoffFeatureStateService = TestBed.inject(
        SharedEstimatingGraphicalTakeoffFeatureStateService
      );
      service.getGroupQuantities(annotationGroup);

      expect(annotationQuantityProcessor.getGroupQuantities).toHaveBeenCalledOnceWith(annotationGroup, false);
    });
  });
});
