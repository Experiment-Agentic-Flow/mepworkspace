import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { HcuiSplitPrimaryDrawingFeatureStateService } from './hcui-split-primary-drawing-feature-state.service';

describe('HcuiSplitPrimaryDrawingFeatureStateService', () => {
  let estimateFacade: EstimatesFacade;
  let takeoffOrchestratorFacade: TakeoffOrchestratorFacade;
  let drawingsFacade: DrawingsFacade;

  beforeEach(() => {
    estimateFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: EMPTY,
    });

    takeoffOrchestratorFacade = MockService(TakeoffOrchestratorFacade, {
      isDeleteTakeoffSuccessfully$: EMPTY,
      deleteErrorInformation$: EMPTY,
    });

    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawing$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: EstimatesFacade, useValue: estimateFacade },
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacade },
        { provide: DrawingsFacade, useValue: drawingsFacade },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);
    expect(service).toBeTruthy();
  });

  it(`should subscribe to selectedDrawing from drawingsFacade`, () => {
    const selectedDrawing = { id: 'test_id' } as Drawing;
    drawingsFacade.selectedDrawing$ = of(selectedDrawing);
    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);

    const emits = [];
    service.selectedDrawing$.subscribe((selectedDrawing) => emits.push(selectedDrawing));

    expect(emits[0]).toEqual(selectedDrawing);
  });
});
