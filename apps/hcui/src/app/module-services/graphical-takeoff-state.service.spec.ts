import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import {
  CanvasCommand
} from '@hcworkspace/data-models/estimate-models';
import {AuthFacade} from '@hcworkspace/persist';
import { GraphicalTakeoffStateService } from './graphical-takeoff-state.service';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { StateService, TakeoffConfig, TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingsStateService } from './drawings-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

describe('GraphicalTakeoffStateService', () => {
  
  beforeEach(() => {

    TestBed.configureTestingModule({
      
      providers: [GraphicalTakeoffStateService,
        { provide: EstimatesFacade, useValue: {} },
        { provide: DrawingsFacade, useValue: {} },
        { provide: DrawingsStateService, useValue: {} },
        { provide: TakeoffFacade, useValue: {} },        
        { provide: AuthFacade, useValue: {} },
        { provide: ContentProviderFactory, useValue: {} }
      ]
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

    subject.selectDrawingScale("test");

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.selectDrawing("test");

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call convertDrawing on the drawingsFacade when convertDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.convertDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'convertDrawing');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.convertDrawing("test", "test", "test", "test");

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

    subject.loadAll("test");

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
    const authFacadeStub = TestBed.inject(AuthFacade) as AuthFacade;
    authFacadeStub.clearSession = () => {};

    const facadeSpy = spyOn(authFacadeStub, 'clearSession');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.clearSession();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call canDeleteDrawing on the DrawingsStateService when canDeleteDrawing is called', () => {
    const drawingsStateServiceStub = TestBed.inject(DrawingsStateService) as DrawingsStateService;
    drawingsStateServiceStub.canDeleteDrawing = () => of();

    const serviceSpy = spyOn(drawingsStateServiceStub, 'canDeleteDrawing');
    const subject = TestBed.inject(GraphicalTakeoffStateService);

    subject.canDeleteDrawing("test");

    expect(serviceSpy).toHaveBeenCalled();
  });

  describe('SetScale', ()=> {
    it('Should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale({id: "ScaleId"}, {id: "activeDrawId", scaleId: "activeDrawScaleId"});

      expect(editDrawingScaleSpy).toHaveBeenCalledWith("activeDrawId",{id: "ScaleId"},"activeDrawScaleId");
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is falsy and activedrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale("", {id: "activeDrawId"});

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is truthy and activedrawing is falsy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale({id: "ScaleId"}, "");

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });

    it('Should call drawingsFacade.editDrawingScale with undefined values if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale({id: "ScaleId"}, true);

      expect(editDrawingScaleSpy).toHaveBeenCalledWith(undefined, {id: "ScaleId"}, undefined);
    });

  });
});
