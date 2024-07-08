import { TestBed } from '@angular/core/testing';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedEstimatingGraphicalTakeoffMainFeatureStateService } from './shared-estimating-graphical-takeoff-main-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('SharedEstimatingGraphicalTakeoffMainFeatureStateService', () => {
  let annotationsFacade: AnnotationsFacade;
  let autocountFacade: AutocountFacade;   
  let estimatesFacade: EstimatesFacade;
  let layersFacade: LayersFacade;  
  let sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService;
  let drawingsService: DrawingsService;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let drawingsFacade: DrawingsFacade;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);

    autocountFacade = MockService(AutocountFacade);
    estimatesFacade = MockService(EstimatesFacade);

    drawingsFacade = MockService(DrawingsFacade, {
      activeDrawingScale$: EMPTY,
      drawingsListFilterText$: EMPTY,
      selectedDrawing$: EMPTY,
      currentActiveDrawings$: EMPTY,
    });
    spyOnAllFunctions(drawingsFacade);


    layersFacade = MockService(LayersFacade, {
      setActiveLayer: () => {},
    });
    spyOnAllFunctions(layersFacade);

    sharedGraphicalTakeoffSettingsStateService = MockService(SharedGraphicalTakeoffSettingsStateService, {
      userSettings$: of(),
    });

    drawingsService = MockService(DrawingsService);
    mepAuthenticateFacade = MockService(MepAuthenticateFacade);
    spyOnAllFunctions(mepAuthenticateFacade);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: HcuiEstimatesFacade, useValue: estimatesFacade },
        { provide: LayersFacade, useValue: layersFacade },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useValue: sharedGraphicalTakeoffSettingsStateService,
        },
        { provide: DrawingsService, useValue: drawingsService },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    expect(service).toBeTruthy();
  });

  describe('setScaleOnDrawing', () => {
    it('should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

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
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

      service.setScaleOnDrawing(undefined, { id: 'activeDrawId' } as Drawing);

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });
  });

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

    service.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalledOnceWith('test');
  });

  it('Should call canDeleteLinkedAnnotations to toBe truthy', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    service.canDeleteLinkedAnnotations();

    expect(service.canDeleteLinkedAnnotations()).toBeTruthy();
  });

  it('should call saveCalibratedDrawingScale on the drawingsFacade when saveCalibratedDrawingScale is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    drawingFacadeStub.saveCalibratedDrawingScale = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'saveCalibratedDrawingScale');
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

    service.saveCalibratedDrawingScale(<any>{});

    expect(facadeSpy).toHaveBeenCalled();
  });

  describe('AutocountFacade', () => {
    it('should call the updateSelectedMatches on the AutocountFacade when updateSelectedMatches is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'updateSelectedMatches');
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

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
  });

  it('should set selectedEstimate$ with then selectedEstimate$ from EstimatesFacade', () => {
    const estimate: Estimate = <any>{
      id: 'id',
      name: 'name',
    };
    const estimatesFacadeStub = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = of(estimate);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

    const emit = [];
    service.selectedEstimate$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(estimate);
  });

  it('Should call update and updateCurrentAdderOrElevationValue drawing through the annotations facade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

    service.updateCurrentAdderOrElevationValue(123);

    expect(annotationsFacade.updateCurrentAdderOrElevationValue).toHaveBeenCalledOnceWith(123);
  });

  it('should set currentAdderOrElevationValue$ with the currentAdderOrElevationValue$ from the AnnotationsFacade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.currentAdderOrElevationValue$ = of(456);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

    const emit = [];
    service.currentAdderOrElevationValue$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(456);
  });
 
  it('should set userName$ and userId$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userName$ = of('user-name');
    mepAuthenticateFacade.userId$ = of('user-id');
    const userNameEmits = [];
    const userIdsEmits = [];
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    subject.userName$.subscribe((e) => userNameEmits.push(e));
    subject.userId$.subscribe((e) => userIdsEmits.push(e));
    expect(userNameEmits[0]).toEqual('user-name');
    expect(userIdsEmits[0]).toEqual('user-id');
  });
});
