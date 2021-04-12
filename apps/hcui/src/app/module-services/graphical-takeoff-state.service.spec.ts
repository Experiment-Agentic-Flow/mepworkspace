import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { CanvasCommand, ContentProvider, EstimateLineItem, EstimateLineItemCreationConfig, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade, AnnotationsService} from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/data-access';
import { getTestScheduler } from 'jasmine-marbles';
import { hot } from 'jasmine-marbles/es6';
import { Annotation } from '@hcworkspace/shared/annotations/data-access';
import { GraphicalTakeoffStateService } from './graphical-takeoff-state.service';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { DrawingsStateService } from './drawings-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { of, throwError} from 'rxjs';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EstimateLineItemService, EstimateTakeoffConfig, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

describe('GraphicalTakeoffStateService', () => {
  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  beforeEach(() => {
    const estimatesFacadeStub = {
      currency$: of('USD'),
      selectedEstimateId$: of('id')
    }

    const estimateTakeoffFacadeStub = {
      createEstimateLineItem(item){},
      deleteEstimateLineItem(itemId: string) {},
      selectedEstimateLineItem$: of(),
      isEstimateItemCreated$: of(),
      isEstimateItemError$: of(),
      updateEstimateLineItemQuantity(itemId: string, quantity: number) {},
      isEstimateItemQuantityUpdated$: of(false),
    };

    const annotationsFacade = {
      currentAnnotation$: of(),
      deleteAnnotationGroupByEstimateLineItemId(item){},
      get flattenedAnnotations$() { return of({objects:[{id: "1234"}]});},
      get annotationGroups$() { return of({objects:[{id: "1234"}]});},
      persistAnnotation(item){},
      updateAnnotationGroup(annotationGroup: any){},
      isAnnotationGroupUpdated$: of(false),
      isAnnotationGroupError$: of(false),
      deleteAnnotationGroupById(){}

    };

    const annotationsService = {
      saveAnnotationGroup(item){},
      updateAnnotationsOnScaleChange(drawingId, scaleMultiplier){}
    };

    const estimateLineItemService = {
      createEstimateLineItemFromCatalog(estimateLineItemCreationConfig: EstimateLineItemCreationConfig){},
      deleteEstimateLineItem(lineItemId){},
      reloadItems(){},
      updateEstimateItemsOnScaleChange(drawingId, scaleMultiplier){},
      updateEstimateLineItemQuantity(itemId: string,quantity: number){}



    };

    const licenseFacadeStub = <any> {
      featureWBS$: of(false),
      featureBaseManageWBS$: of(false)
    }

    const wbsFacadeStub = <any> {
      customerWbsNodes$: of()
    }

    TestBed.configureTestingModule({
      imports:[
        TranslocoTestingModule
      ],
      providers: [
        GraphicalTakeoffStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: AnnotationsService, useFactory: () => annotationsService },
        { provide: ContentProviderFactory, useValue: {} },
        { provide: ContentViewTypeService, useValue: {} },
        { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
        { provide: DrawingsFacade, useValue: {} },
        { provide: DrawingsStateService, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemService },
        { provide: EstimateTakeoffConfig, useValue: {} },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: MepAuthenticateFacade, useValue: {} },
        { provide: TakeoffFacade, useValue: {} },
        { provide: ToastService, useValue: MockService(ToastService) },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub},
        { provide: WbsFacade, useFactory: () => wbsFacadeStub }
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

  it('should call addCanvasCommand on the takeoffFacade when addCanvasCommand is called', () => {
    const takeoffFacadeStub = TestBed.inject(TakeoffFacade) as TakeoffFacade;
    takeoffFacadeStub.addCanvasCommand = () => {};

    const facadeSpy = spyOn(takeoffFacadeStub, 'addCanvasCommand');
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

  describe('commitTakeoff', () => {
    it('should not call the annotation service when saving estimate item fails', () => {
      //arrange
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      estimateTakeoffFacade.selectedEstimateLineItem$ = hot('a', {a: <EstimateLineItem>{ quantity: 10, itemDescription: 'An item' }});
      estimateTakeoffFacade.isEstimateItemCreated$ = hot(      '--b', { b: false });
      estimateTakeoffFacade.isEstimateItemError$ = hot(        '--a', { a: true });
      annotationsFacade.currentAnnotation$ = hot(              'a', { a: <AnnotationGroup> {id: '1', annotations: [<Annotation>{ id:'123', type:'circle' }]} });

      spyOn(annotationsFacade, 'persistAnnotation');

      spyOn(estimateTakeoffFacade, 'createEstimateLineItem');

      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'saveAnnotationGroup').and.returnValue(of(<any>{}));

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      service.commitTakeoff().subscribe();

      getTestScheduler().flush();

      expect(estimateTakeoffFacade.createEstimateLineItem).toHaveBeenCalled();
      expect(mockAnnotationsService.saveAnnotationGroup).not.toHaveBeenCalled();
      expect(annotationsFacade.persistAnnotation).not.toHaveBeenCalled();
    });
  });

  describe('updateAnnotationsAndEstimateItemsForScaleChange', () => {
    it('should retry 3 times when Annotations service fails', fakeAsync(() => {
      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'updateAnnotationsOnScaleChange').and.returnValues(throwError('error'), throwError('error'), throwError('error'), throwError('error'));

      const mockEstimateItemService = TestBed.inject(EstimateLineItemService);
      spyOn(mockEstimateItemService, 'updateEstimateItemsOnScaleChange').and.returnValue(of(<any>{}));

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      let result = [];

      service.updateAnnotationsAndEstimateItemsForScaleChange('drawing-id', 0.75).subscribe( x => result.push(x));
      flush();

      expect(mockAnnotationsService.updateAnnotationsOnScaleChange).toHaveBeenCalledTimes(1 + 3);
      expect(mockEstimateItemService.updateEstimateItemsOnScaleChange).not.toHaveBeenCalled();
    }));
    it('should retry 3 times when estimate line item service fails', fakeAsync(() => {
      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'updateAnnotationsOnScaleChange').and.returnValue(of(<any>{}));

      const mockEstimateItemService = TestBed.inject(EstimateLineItemService);
      spyOn(mockEstimateItemService, 'updateEstimateItemsOnScaleChange').and.returnValues(throwError('error'), throwError('error'), throwError('error'), throwError('error'), of(<any>{}));

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      let result = [];

      service.updateAnnotationsAndEstimateItemsForScaleChange('drawing-id', 0.75).subscribe( x => result.push(x));
      flush();

      expect(mockEstimateItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledTimes(1 + 3);
      expect(mockAnnotationsService.updateAnnotationsOnScaleChange).toHaveBeenCalledTimes(1);
    }));
    it('should not call the estimate item service when saving annotations fails', fakeAsync(() => {
      //arrange
      const mockAnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(mockAnnotationsService, 'updateAnnotationsOnScaleChange').and.returnValues(throwError('error'), throwError('error'), throwError('error'), throwError('error'),);

      const mockEstimateItemService = TestBed.inject(EstimateLineItemService);
      spyOn(mockEstimateItemService, 'updateEstimateItemsOnScaleChange').and.returnValue( of(<any>{}));

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      let result = [];

      service.updateAnnotationsAndEstimateItemsForScaleChange('drawing-id', 0.75).subscribe( x => result.push(x));
      flush();

      expect(mockAnnotationsService.updateAnnotationsOnScaleChange).toHaveBeenCalledTimes(1 + 3);
      expect(mockEstimateItemService.updateEstimateItemsOnScaleChange).not.toHaveBeenCalled();
    }));
  });

  it('should call createEstimateLineItem on the estimate-line-item service when createEstimateLineItem() on the state service is called', fakeAsync(() => {
    const estimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const mockEstimateLineItemCreationConfig: EstimateLineItemCreationConfig = {
      itemId: '123',
      estimateId: 'estimate-id',
      contentProvider: <any> {},
      drawingId: 'drawing-id',
      drawingName: 'drawing-name'
    }

    service.createEstimateLineItem(mockEstimateLineItemCreationConfig);

    expect(estimateLineItemService.createEstimateLineItemFromCatalog).toHaveBeenCalledWith(mockEstimateLineItemCreationConfig);
  }));

  it('should call createEstimateLineItem on the estimate-line-item service when createEstimateLineItem() without drawing id on the state service is called', fakeAsync(() => {
    const estimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);


    const mockEstimateLineItemCreationConfig: EstimateLineItemCreationConfig = {
      itemId: '123',
      estimateId: 'estimate-id',
      contentProvider: <any> {},
    }

    service.createEstimateLineItem(mockEstimateLineItemCreationConfig);

    expect(estimateLineItemService.createEstimateLineItemFromCatalog).toHaveBeenCalledWith(mockEstimateLineItemCreationConfig);
  }));

  it('should call estimate takeoff facade and annotations service when committing a line item', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const annotationsService = TestBed.inject(AnnotationsService);

    estimateTakeoffFacade.selectedEstimateLineItem$ = hot('a', { a: <EstimateLineItem>{ quantity: 10, itemDescription: 'An item' }});
    estimateTakeoffFacade.isEstimateItemError$ = hot(        'b', { b: false });
    estimateTakeoffFacade.isEstimateItemCreated$ = hot(      'a', { a: true });
    annotationsFacade.currentAnnotation$ = hot(              'a', { a: <AnnotationGroup> {id: '1', annotations: [<Annotation>{ id:'123', type:'circle' }]} });

    spyOn(annotationsFacade, 'persistAnnotation').and.returnValue();
    spyOn(estimateTakeoffFacade, 'createEstimateLineItem');
    spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(of(<AnnotationGroup>{id:'1', annotations:[<Annotation>{ id:'123', type:'circle' }] }));

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.commitTakeoff().subscribe();

    getTestScheduler().flush();

    expect(estimateTakeoffFacade.createEstimateLineItem).toHaveBeenCalled();
    expect(annotationsService.saveAnnotationGroup).toHaveBeenCalled();
    expect(annotationsFacade.persistAnnotation).toHaveBeenCalled();
  });

  describe('deleteTakeoff', () => {
    it('should call estimate-line-item service and annotations facade and call reloadItems on the estimate-line-item service when finished', fakeAsync(() => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      annotationsFacade.currentAnnotation$ = of(<AnnotationGroup>{id: '1', annotations: []})

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(estimateLineItemService, 'reloadItems');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(true);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      const result = [];
      service.deleteTakeoff("123","").subscribe((res) => result.push(res));

      flush();
      expect(estimateTakeoffFacade.deleteEstimateLineItem).toHaveBeenCalled();
      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalled();
      expect(estimateLineItemService.reloadItems).toHaveBeenCalled();
      flush();
    }));

    it('should toast a success message when the line item has been deleted and the Item description is not null', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastSuccessSpy = spyOn(toastService, 'success');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(true);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.deleteTakeoff("123","Test description").subscribe();

      flush();
      expect(toastSuccessSpy).toHaveBeenCalled();
      flush();
    }));

    it('should toast a generic success message when the line item has been deleted and the Item description is null', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastSuccessSpy = spyOn(toastService, 'success');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(true);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.deleteTakeoff("123","").subscribe();

      flush();
      expect(toastSuccessSpy).toHaveBeenCalledWith(translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'), 'success');
      flush();
    }));

    it('should toast a failure message when the line item has failed to delete', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastErrorSpy = spyOn(toastService, 'error');

      estimateTakeoffFacade.isEstimateItemError$ = of(true);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(false);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(false);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.deleteTakeoff("123","").subscribe({
        error: (err) => {
          expect(err).toEqual(new Error('Estimate line item deletion failed'));         
        }
      });
     
      flush();
      expect(toastErrorSpy).toHaveBeenCalledWith(translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));

      flush();
    }));

    it('should toast a failure message when the line item deletes successfully but the annotation has failed to delete', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');
      const toastErrorSpy = spyOn(toastService, 'error');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(true);
      annotationsFacade.isAnnotationGroupDeleted$ = of(false);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.deleteTakeoff("123","").subscribe({
        error: (err) => {
          expect(err).toEqual(new Error('Annotation deletion failed'));         
        }
      });

      flush();
      expect(toastErrorSpy).toHaveBeenCalledWith(translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
      flush();
    }));

    it('should call deleteAnnotationGroupByEstimateLineItemId if deleteEstimateLineItem succeeds', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(true);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.deleteTakeoff("123","").subscribe();

      flush();
      expect(estimateTakeoffFacade.deleteEstimateLineItem).toHaveBeenCalled();
      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalled();
      flush();
    }));

    it('should not call deleteAnnotationGroupByEstimateLineItemId if deleteEstimateLineItem fails', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);

      spyOn(estimateTakeoffFacade, 'deleteEstimateLineItem');
      spyOn(annotationsFacade, 'deleteAnnotationGroupByEstimateLineItemId');

      estimateTakeoffFacade.isEstimateItemError$ = of(true);
      estimateTakeoffFacade.isEstimateItemDeleted$ = of(false);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupDeleted$ = of(false);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.deleteTakeoff("123","").subscribe({
        error: (err) => {
          expect(err).toEqual(new Error('Estimate line item deletion failed'));         
        }
      });

      flush();
      expect(estimateTakeoffFacade.deleteEstimateLineItem).toHaveBeenCalled();
      expect(annotationsFacade.deleteAnnotationGroupByEstimateLineItemId).not.toHaveBeenCalled();
      flush();
    }));

  });

  describe('reloadAuditTrail', () => {
    it('should call reloadItems on the estimate-line-item service',  () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      spyOn(estimateLineItemService, 'reloadItems');

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.reloadAuditTrail();

      expect(estimateLineItemService.reloadItems).toHaveBeenCalled();

    });
  });

  it('should toast a success message when the line item has been saved', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const toastService = TestBed.inject(ToastService);

    const toastSuccessSpy = spyOn(toastService, 'success');
    estimateTakeoffFacade.selectedEstimateLineItem$ = hot('a', {a: <EstimateLineItem>{ quantity: 10, itemDescription: 'An item' }});
    estimateTakeoffFacade.isEstimateItemError$ = hot(        'b|', { a: true, b: false });
    estimateTakeoffFacade.isEstimateItemCreated$ = hot(      'b-a|', { a: true, b: false });
    annotationsFacade.currentAnnotation$ = hot(              'a', { a: <AnnotationGroup> {id: '1', annotations: []} });

    const service = TestBed.inject(GraphicalTakeoffStateService);
    service.commitTakeoff().subscribe();

    getTestScheduler().flush();

    expect(toastSuccessSpy).toHaveBeenCalled();
  });

  it('should toast failure message when the line item has not been saved', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const toastService = TestBed.inject(ToastService);

    const toastErrorSpy = spyOn(toastService, 'error');

    estimateTakeoffFacade.selectedEstimateLineItem$ = hot('a', {a: <EstimateLineItem>{ quantity: 10, itemDescription: 'An item' }});
    estimateTakeoffFacade.isEstimateItemError$ = hot(        'a|', { a: true });
    estimateTakeoffFacade.isEstimateItemCreated$ = hot(      'b|', { b: false });
    annotationsFacade.currentAnnotation$ = hot(              'a', { a: <AnnotationGroup> {id: '1', annotations: []} });

    estimateTakeoffFacade.selectedEstimateLineItem$ = of(<EstimateLineItem>{quantity: 10})
    annotationsFacade.currentAnnotation$ = of(<AnnotationGroup>{id: '1', annotations: []})

    spyOn(estimateTakeoffFacade, 'createEstimateLineItem');

    const service = TestBed.inject(GraphicalTakeoffStateService);
    service.commitTakeoff().subscribe();

    getTestScheduler().flush();

    expect(toastErrorSpy).toHaveBeenCalled();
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
    wbsFacade.customerWbsNodes$ = of(<WbsNode[]>{})

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.customerWbsNodes$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<WbsNode[]>{});
  });

  it('should call takeoffQuantityChanged', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.takeoffQuantityChanged = jasmine.createSpy('takeoffQuantityChanged');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.takeoffQuantityChanged(100);

    expect(estimateTakeoffFacade.takeoffQuantityChanged).toHaveBeenCalledWith(100);
  });

  it('should call AnnotationsFacade.saveNonTakeoffAnnotations if called on the state service', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
    annotationsFacadeStub.saveNonTakeoffAnnotations = (arg:any)=>{};

    const facadeSpy = spyOn(annotationsFacadeStub, 'saveNonTakeoffAnnotations');
    const subject = TestBed.inject(GraphicalTakeoffStateService);
    const annotationGroup = <any>{ id: "test" };

    subject.saveNonTakeoffAnnotations(annotationGroup);

    expect(facadeSpy).toHaveBeenCalledWith(annotationGroup);
  });

  describe('updateAnnotationGroup', () => {
    it('should call updateEstimateLineItemQuantity on the estimateTakeoffFacade', fakeAsync(() => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      spyOn(estimateTakeoffFacade, 'updateEstimateLineItemQuantity');

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      const result = [];
      service.updateAnnotationGroup(<any>{id:"123456", estimateLineItemId: "est12346"},89461.52)

      flush();
      expect(estimateTakeoffFacade.updateEstimateLineItemQuantity).toHaveBeenCalledWith("est12346",89461.52);

    }));

    it('should call updateAnnotationGroup on the annotationsFacade if the EstimateItemQuantity is updated successfully', fakeAsync(() => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(true);

      spyOn(estimateLineItemService, 'reloadItems');
      spyOn(annotationsFacade, 'updateAnnotationGroup');

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      const result = [];
      service.updateAnnotationGroup(<any>{id:"123456", estimateLineItemId: "est12346"},89461.52)

      flush();
      expect(annotationsFacade.updateAnnotationGroup).toHaveBeenCalledWith(<any>{id:"123456", estimateLineItemId: "est12346"});

    }));

    it('should not call updateAnnotationGroup on the annotationsFacade if the EstimateItemQuantity update fails', fakeAsync(() => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);

      estimateTakeoffFacade.isEstimateItemError$ = of(true);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(false);

      spyOn(estimateLineItemService, 'reloadItems');
      spyOn(annotationsFacade, 'updateAnnotationGroup');

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      const result = [];
      service.updateAnnotationGroup(<any>{id:"123456", estimateLineItemId: "est12346"},89461.52)

      flush();
      expect(annotationsFacade.updateAnnotationGroup).not.toHaveBeenCalled();

    }));

    it('should reload the audit trail and produce a success toast message if both the annotations and the estimate line item are updated successfully', fakeAsync(() => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isEstimateItemError$ = of(false);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(toastService, 'success');
      spyOn(toastService, 'error');
      spyOn(estimateLineItemService, 'reloadItems');

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.updateAnnotationGroup(<any>{id:"123456", estimateLineItemId: "est12346"},89461.52)

      flush();
      expect(estimateLineItemService.reloadItems).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
    }));

    it('should not reload the audit trail and should show a toast error if both the annotations and the estimate line item are not updated successfully', fakeAsync(() => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const toastService = TestBed.inject(ToastService);

      estimateTakeoffFacade.isEstimateItemError$ = of(true);
      estimateTakeoffFacade.isEstimateItemQuantityUpdated$ = of(true);
      annotationsFacade.isAnnotationGroupError$ = of(false);
      annotationsFacade.isAnnotationGroupUpdated$ = of(true);

      spyOn(toastService, 'error');
      spyOn(toastService, 'success');
      spyOn(estimateLineItemService, 'reloadItems');

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      service.updateAnnotationGroup(<any>{id:"123456", estimateLineItemId: "est12346"},89461.52)

      flush();
      expect(estimateLineItemService.reloadItems).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    }));
  });


  it('should return featureBaseManageWBS$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureBaseManageWBS$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.isFeatureBaseManageWBS$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });
});
