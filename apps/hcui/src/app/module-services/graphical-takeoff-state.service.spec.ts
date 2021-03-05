import { Currency } from '@hcworkspace/utils-common';
import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { CanvasCommand, Catalog, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade, AnnotationsService} from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/data-access';
import { GraphicalTakeoffStateService } from './graphical-takeoff-state.service';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { DrawingsStateService } from './drawings-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EMPTY, of } from 'rxjs';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EstimateLineItemService, EstimateTakeoffConfig, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';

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
      get selectedAssemblyItems$() {
        return EMPTY;
      },
      getSelectedEstimateLineItem$: of()
    };

    const annotationsFacade = {
      persistAnnotation(item){
      },
      currentAnnotation$: of(),
      get flattenedAnnotations$() {
          return EMPTY
      }
    };

    const annotationsService = {
      saveAnnotationGroup(item){
      }
    };

    const estimateLineItemService = {
      createEstimateLineItem(item){}
    };


    TestBed.configureTestingModule({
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

  it('should call loadAll on the takeoffFacade when loadAll is called', () => {
    const takeoffFacadeStub = TestBed.inject(TakeoffFacade) as TakeoffFacade;
    takeoffFacadeStub.loadAll = () => {};

    const facadeSpy = spyOn(takeoffFacadeStub, 'loadAll');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.loadAll('test');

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

  it('should call deleteTakeoff on the takeoffFacade when deleteTakeoff is called', () => {
    const takeoffFacadeStub = TestBed.inject(TakeoffFacade) as TakeoffFacade;
    takeoffFacadeStub.deleteTakeoff = () => {};

    const facadeSpy = spyOn(takeoffFacadeStub, 'deleteTakeoff');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.deleteTakeoff('drawingId', 'deleteId');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call unloadTakeoff on the takeoffFacade when unloadTakeoff is called', () => {
    const takeoffFacadeStub = TestBed.inject(TakeoffFacade) as TakeoffFacade;
    takeoffFacadeStub.unloadTakeoff = () => {};

    const facadeSpy = spyOn(takeoffFacadeStub, 'unloadTakeoff');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.unloadTakeoff();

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
    const estimatesFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;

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

  it('should set selectedAssemblyItems$ with the selectedAssemblyItems$ from EstimateTakeoffFacade', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const expectedAssemblyItems = [
      <EstimateLineItem>{ id: '12', catalog: Catalog.Assemblies, itemDescription: 'description' },
    ];
    spyOnProperty(estimateTakeoffFacade, 'selectedAssemblyItems$').and.returnValue(of(expectedAssemblyItems));

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.selectedAssemblyItems$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedAssemblyItems);
  });

  it('should set drawingAnnotations$ with the flattenedAnnotations$ from AnnotationsFacade', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    const expectedAnnotations = [
      {},
    ];
    spyOnProperty(annotationsFacade, 'flattenedAnnotations$').and.returnValue(of(expectedAnnotations));

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.drawingAnnotations$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedAnnotations);
  });

  it('should call estimate-line-item service and annotations service to when committing a line item', fakeAsync(() => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const estimateLineItemService = TestBed.inject(EstimateLineItemService);
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const annotationsService = TestBed.inject(AnnotationsService);

    estimateTakeoffFacade.getSelectedEstimateLineItem$ = of(<EstimateLineItem>{quantity: 10})
    annotationsFacade.currentAnnotation$ = of(<AnnotationGroup>{id: '1', annotations: []})

    spyOn(annotationsFacade, 'persistAnnotation').and.returnValue();
    spyOn(estimateLineItemService, 'createEstimateLineItem').and.returnValue(of());
    spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(of(<AnnotationGroup>{id:'1', annotations:[] }));

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.commitTakeoff().subscribe((res) => result.push(res));

    flush();
    expect(estimateLineItemService.createEstimateLineItem).toHaveBeenCalled();
    expect(annotationsService.saveAnnotationGroup).toHaveBeenCalled();
    expect(annotationsFacade.persistAnnotation).toHaveBeenCalled();

  }));
});
