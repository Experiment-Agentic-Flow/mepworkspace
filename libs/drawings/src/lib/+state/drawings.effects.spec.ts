import { TestBed } from '@angular/core/testing';
import { Observable, throwError, of } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold, getTestScheduler } from '@nrwl/nx/testing';
import { DrawingsEffects } from './drawings.effects';
import { LoadDrawings, DrawingsLoaded, ConvertDrawing, ConvertDrawingError, DrawingsLoadError, EditDrawingName, EditDrawingNameError, ConvertDrawingSuccess, DeleteDrawing, DeleteDrawingSuccess, EditDrawingNameSuccess } from './drawings.actions';
import { DrawingsService } from '../services/drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
import { ToastService } from '@hcworkspace/toast';
import { ScalesService } from '../services/scales.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('DrawingsEffects', () => {
  let actions: Observable<any>;
  let subject: DrawingsEffects;
  let drawingsServiceStub: DrawingsService;
  let scalesServiceStub: any;
  let drawingsConfig: DrawingsConfig;
  let toastServiceStub: ToastService

  beforeEach(() => {
    const scalesService = <any>{
      getScalesForTenant() {}
    };

    drawingsServiceStub = <any>{ 
      getDrawingsForEstimate(id: string) { },
      convertDrawing() { },
      deleteDrawing(drawingId: string) { },
      updateDrawingName() {}
    };

    scalesServiceStub = {}

    toastServiceStub = <any>{
      error(message:string) { }
    }

    drawingsConfig = <any>{
      estimateIdSelector() { return 'estimate-id'; }
    };
    
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        {provide: DrawingsConfig, useValue: {}},
        DrawingsEffects,
        DataPersistence,
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
        { provide: ScalesService, useFactory: () => scalesService },
        { provide: DrawingsConfig, useFactory: () => drawingsConfig },
        { provide: ToastService, useFactory: () => toastServiceStub },
        provideMockActions(() => actions)
      ]
    });

    subject = TestBed.get(DrawingsEffects);
  });

  describe('loadDrawings$', () => {
    it('should return a drawing loaded action with a payload of drawings for the specified id', () => {
      const drawingResponse = ['A', 'B'];
      spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.callFake(() => of(drawingResponse) );

      actions = hot('-a-|', { a: new LoadDrawings() });

      expect(subject.loadDrawings$).toBeObservable(
        hot('-a-|', { a: new DrawingsLoaded(<any>drawingResponse) })
      );
    });

    it('should handle errors by returning a drawings load error action', () => {
      spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.returnValue(throwError('error loading drawings'));
      spyOn(toastServiceStub, 'error').and.callFake(() => console.log("fake toast"));
      
      actions = hot('-a-|', { a: new LoadDrawings() });

      expect(subject.loadDrawings$).toBeObservable(
        hot('-a-|', { a: new DrawingsLoadError('error loading drawings') })
      );
    });

    it('should notify the user if there is an error loading drawings', () => {
      
      spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.returnValue(throwError('error loading drawings'));
      const toastSpy=spyOn(toastServiceStub, 'error').and.callFake(() => console.log("fake toast"));
      
      actions = hot('-a-|', { a: new LoadDrawings() });

      expect(subject.loadDrawings$).toBeObservable();

      expect(toastSpy).toHaveBeenCalled();
    });
  });

  describe('convertDrawing$', () => {

    it('should emit actions for LoadDrawings with the payload of the estimate Id and ConvertDrawingSuccess with the id of the drawing', (done) => {
      
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(of('estimate-id'));
     
      //mock hot observable stream containing a single action (a) which is to be handled by the effect.
      actions = hot('-a-|', { a: new ConvertDrawing('drawing-Id', 'filename', 'estimate-id') });
      
      const actionsEmitted = [];
      subject.convertDrawing$.subscribe(action => actionsEmitted.push(action)
        , null
        , () => {
          expect(actionsEmitted[0]).toEqual(new LoadDrawings());
          expect(actionsEmitted[1]).toEqual(new ConvertDrawingSuccess('drawing-Id'));
          done();
      });

      getTestScheduler().flush();
    });

    it('should provide a message to the user when an error occurs', () => {
      actions = hot('-a-|', { a: new ConvertDrawing('drawing-id', 'filename.pdf') });
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('#', {}, 'error!'));
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => console.log("fake toast"));

      expect(subject.convertDrawing$).toBeObservable(
        hot('-a-|', { a: new ConvertDrawingError('error!', 'drawing-id') })
      );
      
      expect(toastSpy).toHaveBeenCalled();
    });

    it('should emit a ConvertDrawingError when an error occurs', () => {
      actions = hot('-a-|', { a: new ConvertDrawing('drawing-id', 'filename.pdf') });
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.convertDrawing$).toBeObservable(
        hot('-a-|', { a: new ConvertDrawingError('error!', 'drawing-id') })
      );
    });
  });

  describe('deleteDrawing', () => {
    it('should call the service to delete the drawing', () => {
      const drawingsService = TestBed.get(DrawingsService);
      const drawingServiceSpy = spyOn(drawingsService, 'deleteDrawing').and.returnValue(cold('a|', {}));
      actions = hot('-a-|', { a: new DeleteDrawing('drawing-id') });

      subject.deleteDrawing$.subscribe();
      getTestScheduler().flush();

      expect(drawingServiceSpy).toHaveBeenCalledWith('drawing-id');

    });

    it('should emit a DeleteDrawingSuccess action on success', () => {
      const drawingsService = TestBed.get(DrawingsService);
      spyOn(drawingsService, 'deleteDrawing').and.returnValue(cold('a|', {}));

      actions = hot('-a-|', { a: new DeleteDrawing('drawing-id') });

      expect(subject.deleteDrawing$).toBeObservable(hot('-a-|', { a: new DeleteDrawingSuccess() }));
    });

    it('should call the toast service on failure', () => {

      const drawingsService = TestBed.get(DrawingsService);
      const toastService = TestBed.get(ToastService);
      const toastServiceSpy = spyOn(toastService, 'error').and.callThrough();
      spyOn(drawingsService, 'deleteDrawing').and.returnValue(throwError('error'));

      actions = hot('-a-|', { a: new DeleteDrawing('drawing-id') });
      subject.deleteDrawing$.subscribe();
      getTestScheduler().flush();
      expect(toastServiceSpy).toHaveBeenCalled();

    });

    it('should emit a LoadDrawings action on failure',()=> {

      const drawingsService = TestBed.get(DrawingsService);
      spyOn(drawingsService, 'deleteDrawing').and.returnValue(throwError('error'));

      actions = hot('-a-|', { a: new DeleteDrawing('drawing-id') });

      expect(subject.deleteDrawing$).toBeObservable(hot('-(a|)', { a: new LoadDrawings() }));

    });
  });

  describe('editDrawingName$', () => {

    it('it should dispatch an EditDrawingNameSuccess action on success', () => {
      const drawingsService = TestBed.get(DrawingsService);
      spyOn(drawingsService, 'updateDrawingName').and.returnValue(cold('a|', {}));
      actions = hot('-a-|', { a: new EditDrawingName('drawingId', 'new name', 'old name') });

      expect(subject.editDrawingName$).toBeObservable(hot('-a-|', { a: new EditDrawingNameSuccess() }));

    });

    it('should call updateDrawing with correct params', () => {
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('a|', {}));
      actions = hot('-a-|', { a: new EditDrawingName('drawingId', 'new name', 'old name') });

      subject.editDrawingName$.subscribe();
      getTestScheduler().flush();

      expect(updateSpy).toHaveBeenCalledWith('drawingId', 'new name');
    });

    it('should return a RevertDrawingName action on error', () => {
      spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('#|', 'error'));
      actions = hot('-a-|', { a: new EditDrawingName('drawingId', 'new name', 'old name') });

      expect(subject.editDrawingName$).toBeObservable(hot('-a-|', { a: new EditDrawingNameError('drawingId', 'old name') }));
    });

    it('should call the toast service on failure', () => {

      const drawingsService = TestBed.get(DrawingsService);
      const toastService = TestBed.get(ToastService);
      const toastServiceSpy = spyOn(toastService, 'error').and.callThrough();
      spyOn(drawingsService, 'updateDrawingName').and.returnValue(throwError('error'));

      actions = hot('-a-|', { a: new EditDrawingName('drawing-id', 'new name', 'old name') });
      subject.editDrawingName$.subscribe();
      getTestScheduler().flush();
      expect(toastServiceSpy).toHaveBeenCalled();

    });
  });
});
