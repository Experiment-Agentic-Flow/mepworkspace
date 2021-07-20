import { fakeAsync, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import {
  CanvasCommand,
  EstimateLineItem,
  EstimateLineItemCreationConfig,
  WbsNode,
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
import { EstimateItemHelper } from '../services/estimate-item-helper.service';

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
      featureWBS$: of(false),
      featureBaseManageWBS$: of(false),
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

    const estimateItemHelperStub: EstimateItemHelper = <any>{
      addEstimateItem() {},
      buildItemWbsMetadata() {},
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
        {
          provide: EstimateItemHelper,
          useFactory: () => estimateItemHelperStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(GraphicalTakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should call selectDrawingScale on the drawingsFacade when selectDrawingScale is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.selectDrawingScale = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawingScale');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.selectDrawingScale('test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call convertDrawing on the drawingsFacade when convertDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.convertDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'convertDrawing');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.convertDrawing('test', 'test', 'test', 'test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call addCanvasCommand on the annotationsFacade when addCanvasCommand is called', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.setActiveCanvasCommand = () => {};

    const facadeSpy = spyOn(annotationsFacadeStub, 'setActiveCanvasCommand');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.addCanvasCommand({} as CanvasCommand);

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call deleteAnnotationGroupById on the takeoffFacade when deleteAnnotationGroupById is called', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.deleteAnnotationGroupById = () => {};

    const facadeSpy = spyOn(annotationsFacadeStub, 'deleteAnnotationGroupById');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.deleteAnnotationGroupById('groupid');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call loadAnnotationsForDrawing on the annotationsFacade when loadAnnotationsForDrawing is called', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.loadAnnotationsForDrawing = () => {};

    const facadeSpy = spyOn(annotationsFacadeStub, 'loadAnnotationsForDrawing');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.loadAnnotationsForDrawing('drawingId');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call clearSession on the authFacade when clearSession is called', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.clearSession = () => {};

    const facadeSpy = spyOn(mepAuthenticateFacade, 'clearSession');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.clearSession();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call canDeleteDrawing on the DrawingsStateService when canDeleteDrawing is called', () => {
    const drawingsStateServiceStub = TestBed.inject(DrawingsStateService) as DrawingsStateService;
    drawingsStateServiceStub.canDeleteDrawing = () => of();

    const serviceSpy = spyOn(drawingsStateServiceStub, 'canDeleteDrawing');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.canDeleteDrawing('test');

    expect(serviceSpy).toHaveBeenCalled();
  });

  it('should call getCurrencySymbol will estimatesFacade.currency$ and narrow', () => {
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    const result = [];
    subject.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('$');
  });

  it('should call addEstimateItem on the estimateItemHelper when addEstimateItem is called', () => {
    const estimateItemHelperStub = TestBed.inject(EstimateItemHelper) as EstimateItemHelper;
    estimateItemHelperStub.addEstimateItem = () => {};

    const addEstimateItemSpy = spyOn(estimateItemHelperStub, 'addEstimateItem');
    const subject = TestBed.inject(GraphicalTakeoffStateService);
    const wbsNode = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };
    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    subject.addEstimateItem(estimateItem, wbsNode);

    expect(addEstimateItemSpy).toHaveBeenCalledWith(estimateItem, wbsNode);
  });

  it('should set lastUsedNode$ with the lastUsedNode$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expected: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    spyOnProperty(wbsFacade, 'lastUsedNode$').and.returnValue(of(expected));

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.lastUsedNode$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  describe('SetScale', () => {
    it('Should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale({ id: 'ScaleId' }, { id: 'activeDrawId', scaleId: 'activeDrawScaleId' });

      expect(editDrawingScaleSpy).toHaveBeenCalledWith('activeDrawId', { id: 'ScaleId' }, 'activeDrawScaleId');
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is falsy and activedrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale('', { id: 'activeDrawId' });

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is truthy and activedrawing is falsy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale({ id: 'ScaleId' }, '');

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });

    it('Should call drawingsFacade.editDrawingScale with undefined values if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale({ id: 'ScaleId' }, true);

      expect(editDrawingScaleSpy).toHaveBeenCalledWith(undefined, { id: 'ScaleId' }, undefined);
    });

    it('ngOnDestroy() should set alive to false', () => {
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      expect(subject.alive).toBeTruthy();

      subject.ngOnDestroy();

      expect(subject.alive).toBeFalsy();
    });
  });

  it('should call createEstimateLineItem on the estimate-line-item service when createEstimateLineItem() on the state service is called', fakeAsync(() => {
    const estimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const mockEstimateLineItemCreationConfig: EstimateLineItemCreationConfig = {
      itemId: '123',
      estimateId: 'estimate-id',
      contentProvider: <any>{},
      drawingId: 'drawing-id',
      drawingName: 'drawing-name',
    };

    service.createEstimateLineItem(mockEstimateLineItemCreationConfig);

    expect(estimateLineItemService.createEstimateLineItemFromCatalog).toHaveBeenCalledWith(
      mockEstimateLineItemCreationConfig
    );
  }));

  it('should call createEstimateLineItem on the estimate-line-item service when createEstimateLineItem() without drawing id on the state service is called', fakeAsync(() => {
    const estimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const mockEstimateLineItemCreationConfig: EstimateLineItemCreationConfig = {
      itemId: '123',
      estimateId: 'estimate-id',
      contentProvider: <any>{},
    };

    service.createEstimateLineItem(mockEstimateLineItemCreationConfig);

    expect(estimateLineItemService.createEstimateLineItemFromCatalog).toHaveBeenCalledWith(
      mockEstimateLineItemCreationConfig
    );
  }));

  describe('reloadAuditTrail', () => {
    it('should call reloadItems on the estimate-line-item service', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      spyOn(estimateLineItemService, 'reloadItems');

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.reloadAuditTrail();

      expect(estimateLineItemService.reloadItems).toHaveBeenCalled();
    });
  });

  it('should return featureWBS$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureWBS$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.featureWBS$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should return customerWbsNodes$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = of(<WbsNode[]>{});

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.customerWbsNodes$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<WbsNode[]>{});
  });

  it('should call updateSelectedLineItemQuantity', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.updateSelectedLineItemQuantity = jasmine.createSpy('updateSelectedLineItemQuantity');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.updateSelectedLineItemQuantity(100);

    expect(estimateTakeoffFacade.updateSelectedLineItemQuantity).toHaveBeenCalledWith(100);
  });

  it('should call AnnotationsFacade.saveNonTakeoffAnnotations if called on the state service', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
    annotationsFacadeStub.saveNonTakeoffAnnotations = (arg: any) => {};

    const facadeSpy = spyOn(annotationsFacadeStub, 'saveNonTakeoffAnnotations');
    const subject = TestBed.inject(GraphicalTakeoffStateService);
    const annotationGroup = <any>{ id: 'test' };

    subject.saveNonTakeoffAnnotations(annotationGroup);

    expect(facadeSpy).toHaveBeenCalledWith(annotationGroup);
  });

  it('should return featureBaseManageWBS$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureBaseManageWBS$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.isBaseManageWbsEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should return isManageWbsSliderOpened$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.isManageWbsSliderOpened$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.isManageWbsSliderOpened$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should call toggleManageWbsSlider on the WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    spyOn(wbsFacade, 'toggleManageWbsSlider');

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.toggleManageWbsSlider(true);

    expect(wbsFacade.toggleManageWbsSlider).toHaveBeenCalledWith(true);
  });

  it('should return featureServerSideCalculations$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureServerSideCalculations$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.featureServerSideCalculations$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  describe('lcFeatures$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Features: value } });
        const subject = TestBed.inject(GraphicalTakeoffStateService);
        expect(subject.lcFeatures$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should update the selected estimate line item size', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.setSelectedLineItemSize = jasmine.createSpy('setSelectedLineItemSize');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.setSelectedLineItemSize('size');

    expect(estimateTakeoffFacade.setSelectedLineItemSize).toHaveBeenCalledWith('size');
  });

  it('should return featureNewApplicationNavigation$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewApplicationNavigation$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    let result;
    subject.featureNewApplicationNavigation$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

  it('should called setIsLineItemDescriptionUniqueError with value', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.setIsLineItemDescriptionUniqueError = jasmine.createSpy('setLineItemDescriptionAlreadyExists');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.setIsLineItemDescriptionUniqueError(true);

    expect(estimateTakeoffFacade.setIsLineItemDescriptionUniqueError).toHaveBeenCalledWith(true);
  });

  it('should return isCustomizeAssemblyEnabled$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureCustomizeAssembly$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    let result;
    subject.isCustomizeAssemblyEnabled$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

  it('should call updateAssemblyItem', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.updateAssemblyItem = jasmine.createSpy('updateAssemblyItem');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const assemblyChanged = { id: '1', quantity: 2 } as EstimateLineItem;
    service.updateAssemblyItem(assemblyChanged);

    expect(estimateTakeoffFacade.updateAssemblyItem).toHaveBeenCalledWith(assemblyChanged);
  });

  it('should cancel current takeoff', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'cancelTakeoff');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.cancelCurrentTakeoff();

    expect(annotationsFacade.cancelTakeoff).toHaveBeenCalled();
  });

  it('should clear canvas command', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'clearActiveCanvasCommand');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.clearCanvasCommand();

    expect(annotationsFacade.clearActiveCanvasCommand).toHaveBeenCalled();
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

  it('should call deleteAssemblyItem', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.deleteAssemblyItem = jasmine.createSpy('deleteAssemblyItem');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const assemblySelectedToDelete = { id: '1', quantity: 2 } as EstimateLineItem;
    service.deleteAssemblyItem(assemblySelectedToDelete);

    expect(estimateTakeoffFacade.deleteAssemblyItem).toHaveBeenCalledWith(assemblySelectedToDelete);
  });
});
