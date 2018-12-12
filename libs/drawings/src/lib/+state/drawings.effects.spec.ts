import { TestBed } from '@angular/core/testing';
import { Observable, throwError, of } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold, getTestScheduler } from '@nrwl/nx/testing';
import { DrawingsEffects } from './drawings.effects';
import {
  LoadDrawings,
  DrawingsLoaded,
  ConvertDrawing,
  ConvertDrawingError,
  DrawingsLoadError,
  DeleteDrawing,
  EditDrawingName,
  EditDrawingNameError,
  DeleteDrawingSuccess,
  EditDrawingNameSuccess
} from './drawings.actions';
import { DrawingsService } from '../services/drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
<<<<<<< HEAD
import { ToastService } from '@hcworkspace/toast';
=======
import { HttpClientTestingModule } from '@angular/common/http/testing';
>>>>>>> HON-546

describe('DrawingsEffects', () => {

  let actions: Observable<any>;
  let subject: DrawingsEffects;
  let drawingsServiceStub: DrawingsService;
  let drawingsConfig: DrawingsConfig;
  let toastServiceStub: ToastService

  beforeEach(() => {
<<<<<<< HEAD
    
    drawingsServiceStub = <any>{ 
      getDrawingsForEstimate() { },
=======

    drawingsServiceStub = <any>{
      getDrawingsForEstimate(id: string) { },
>>>>>>> HON-546
      convertDrawing() { },
      deleteDrawing(drawingId: string) { },
      updateDrawingName() {}
    };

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
<<<<<<< HEAD
      spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.callFake(() => of(drawingResponse) );
      
      actions = hot('-a-|', { a: new LoadDrawings() });
      
=======
      spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.callFake((estimateId)  => {
        if(estimateId === 'estimate-id') return of(drawingResponse)
      });

      actions = hot('-a-|', { a: new LoadDrawings('estimate-id') });

>>>>>>> HON-546
      expect(subject.loadDrawings$).toBeObservable(
        hot('-a-|', { a: new DrawingsLoaded(<any>drawingResponse) })
      );
    });

    it('should handle errors by returning a drawings load error action', () => {
      spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.returnValue(throwError('error loading drawings'));
<<<<<<< HEAD
      
      actions = hot('-a-|', { a: new LoadDrawings() });
=======

      actions = hot('-a-|', { a: new LoadDrawings('A1') });
>>>>>>> HON-546

      expect(subject.loadDrawings$).toBeObservable(
        hot('-a-|', { a: new DrawingsLoadError('error loading drawings') })
      );
    });
  });

  describe('convertDrawing$', () => {
    it('should work', () => {
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('a|', { a: 'some-job-id' }));
      actions = hot('-a-|', { a: new ConvertDrawing('drawingId', 'filename.pdf') });

      expect(subject.convertDrawing$).toBeObservable(
        hot('-a-|', { a: new LoadDrawings() })
      );
    });

    it('should handle errors', () => {
      actions = hot('-a-|', { a: new ConvertDrawing('drawingId', 'filename.pdf') });
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('#', {}, 'There has been an error!'));

      expect(subject.convertDrawing$).toBeObservable(
        hot('-a-|', { a: new ConvertDrawingError('There has been an error!') })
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
