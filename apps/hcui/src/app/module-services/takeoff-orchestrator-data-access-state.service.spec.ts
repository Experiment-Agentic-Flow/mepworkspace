import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { TakeoffOrchestratorDataAccessStateService } from './takeoff-orchestrator-data-access-state.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

describe('TakeoffOrchestratorDataAccessStateService', () => {
  const licenseFacadeStub = <any>{
    featureDevRefactorTakeoff$: of(false),
  };

  const estimatesFacadeStub = <any>{
    selectedEstimateId$: of("123456"),
  };

  const drawingsFacadeStub = <any>{
    selectedDrawing$: of({id: "12345"}),
  };

  const annotationsFacadeStub = <any>{
    currentAnnotation$: of({id: "12345"}),
  };

  const wbsFacadeStub = <any>{
    selectedNodesExtended$: of([{id: "12345"}]),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorDataAccessStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffOrchestratorDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "featureDevAutomaticFittingsPreview$" to value of "featureDevAutomaticFittingsPreview$" from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevAutomaticFittingsPreview$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffOrchestratorDataAccessStateService);
    subject.featureDevAutomaticFittingsPreview$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "featureDevRefactorTakeoff$" to value of "featureDevRefactorTakeoff$" from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevRefactorTakeoff$ = of(true);

    const emits = [];
    const subject = TestBed.inject(TakeoffOrchestratorDataAccessStateService);
    subject.featureDevRefactorTakeoff$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "selectedEstimateId$" to value of "selectedEstimateId$" from the estimates facade', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of("56789");

    const emits = [];
    const subject = TestBed.inject(TakeoffOrchestratorDataAccessStateService);
    subject.selectedEstimateId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual("56789");
  });

  it('should set "selectedDrawing$" to value of "selectedDrawing$" from the drawings facade', () => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.selectedDrawing$ = of(<any>{id: "5678"});

    const emits = [];
    const subject = TestBed.inject(TakeoffOrchestratorDataAccessStateService);
    subject.selectedDrawing$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({id: "5678"});
  });

  it('should set "currentAnnotation$" to value of "currentAnnotation$" from the annotations facade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.currentAnnotation$ = of(<any>{id: "5678"});

    const emits = [];
    const subject = TestBed.inject(TakeoffOrchestratorDataAccessStateService);
    subject.currentAnnotation$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({id: "5678"});
  });

  it('should set "selectedNodesExtended$" to value of "selectedNodesExtended$" from the wbs facade', () => {
    const wbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.selectedNodesExtended$ = of(<any>[{id: "5678"}]);

    const emits = [];
    const subject = TestBed.inject(TakeoffOrchestratorDataAccessStateService);
    subject.selectedNodesExtended$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual([{id: "5678"}]);
  });
});
