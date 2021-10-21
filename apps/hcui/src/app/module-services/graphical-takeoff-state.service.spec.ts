import { fakeAsync, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import {
  CanvasCommand,
  EstimateLineItem,
  EstimateLineItemCreationConfig,
  WbsNode,
  WbsNodeExtended,
} from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { hot } from 'jasmine-marbles/es6';
import { GraphicalTakeoffStateService } from './graphical-takeoff-state.service';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { DrawingsStateService } from './drawings-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EMPTY, of } from 'rxjs';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

describe('GraphicalTakeoffStateService', () => {
  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  beforeEach(() => {
    const estimatesFacadeStub = {
      currency$: of('USD'),
      selectedEstimateId$: of('id'),
    };

    const estimateTakeoffFacadeStub = {
      createLineItem(item) {},
      deleteLineItem(itemId: string) {},
      selectedLineItem$: of(),
      isLineItemCreated$: of(),
      isLineItemError$: of(),
      updateLineItemQuantity(itemId: string, quantity: number) {},
      isLineItemQuantityUpdated$: of(false),
      clearSelectedLineItem() {},
      buildLineItem() {},
    };

    const annotationsFacade = {
      currentAnnotation$: of(),
      deleteAnnotationGroupByEstimateLineItemId(item) {},
      get flattenedAnnotations$() {
        return of({ objects: [{ id: '1234' }] });
      },
      get annotationGroups$() {
        return of({ objects: [{ id: '1234' }] });
      },
      persistAnnotation(item) {},
      updateAnnotationGroup(annotationGroup: any) {},
      isAnnotationGroupUpdated$: of(false),
      isAnnotationGroupError$: of(false),
      deleteAnnotationGroupById() {},
      cancelTakeoff() {},
      clearActiveCanvasCommand() {},
      createAnnotationGroup(payload: any) {},
    };

    const estimateLineItemService = {
      createEstimateLineItemFromCatalog(estimateLineItemCreationConfig: EstimateLineItemCreationConfig) {},
      deleteEstimateLineItem(lineItemId) {},
      reloadItems() {},
      updateEstimateItemsOnScaleChange(drawingId, scaleMultiplier) {},
      updateEstimateLineItemQuantity(itemId: string, quantity: number) {},
    };

    const licenseFacadeStub = <any>{
      featureFlagData$: of(),
    };

    const wbsFacadeStub = <any>{
      customerWbsNodes$: of(),
      get lastUsedNode$() {
        return EMPTY;
      },
      isManageWbsSliderOpened$: of(),
      toggleManageWbsSlider() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        GraphicalTakeoffStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: ContentProviderFactory, useValue: {} },
        { provide: ContentViewTypeService, useValue: {} },
        { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
        { provide: DrawingsFacade, useValue: {} },
        { provide: DrawingsStateService, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemService },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: MepAuthenticateFacade, useValue: {} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(GraphicalTakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should call updateSelectedLineItemQuantity', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.updateSelectedLineItemQuantity = jasmine.createSpy('updateSelectedLineItemQuantity');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.updateSelectedLineItemQuantity(100);

    expect(estimateTakeoffFacade.updateSelectedLineItemQuantity).toHaveBeenCalledWith(100);
  });

  it('should return featureNewApplicationNavigation$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewApplicationNavigation$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    let result;
    subject.featureNewApplicationNavigation$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

  it('should cancel current takeoff', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'cancelTakeoff');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.cancelCurrentTakeoff();

    expect(annotationsFacade.cancelTakeoff).toHaveBeenCalled();
  });

  it('should create annotation group', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'createAnnotationGroup');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.createAnnotationGroup({ groupId: '1' });

    expect(annotationsFacade.createAnnotationGroup).toHaveBeenCalledWith({ groupId: '1' });
  });

  it('should clear selected line item', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOn(estimateTakeoffFacade, 'clearSelectedLineItem');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.clearSelectedLineItem();

    expect(estimateTakeoffFacade.clearSelectedLineItem).toHaveBeenCalled();
  });
});
