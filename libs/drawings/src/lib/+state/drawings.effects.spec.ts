import { TestBed } from '@angular/core/testing';
import { Observable, throwError, of } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold, getTestScheduler } from '@nrwl/nx/testing';
import { DrawingsEffects } from './drawings.effects';
import { LoadDrawings, DrawingsLoaded, ConvertDrawing, ConvertDrawingError, DrawingsLoadError, DeleteDrawing, DrawingDeleted, DeleteDrawingError, EditDrawingName, EditDrawingNameError } from './drawings.actions';
import { DrawingsService } from '../services/drawings.service';

describe('DrawingsEffects', () => {
  let actions: Observable<any>;
  let subject: DrawingsEffects;
  let drawingsServiceStub: DrawingsService;

  beforeEach(() => {
    
    drawingsServiceStub = <any>{ 
      getDrawingsForEstimate(id: string) { },
      convertDrawing() { },
      deleteDrawing(drawingId: string) { },
      updateDrawingName() {}
    };

    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        DrawingsEffects,
        DataPersistence,
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
        provideMockActions(() => actions)
      ]
    });

    subject = TestBed.get(DrawingsEffects);
  });

  describe('loadDrawings$', () => {

    it('should return a drawing loaded action with a payload of drawings for the specified id', () => {
      const drawingResponse = ['A', 'B'];
      spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.callFake((estimateId)  => {
        if(estimateId === 'estimate-id') return of(drawingResponse) 
      });
      
      actions = hot('-a-|', { a: new LoadDrawings('estimate-id') });
      
      expect(subject.loadDrawings$).toBeObservable(
        hot('-a-|', { a: new DrawingsLoaded(<any>drawingResponse) })
      );
    });

    it('should handle errors by returning a drawings load error action', () => {
      spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.returnValue(throwError('error loading drawings'));
      
      actions = hot('-a-|', { a: new LoadDrawings('A1') });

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
        hot('-a-|', { a: new LoadDrawings('some-job-id') })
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
      const drawingServiceSpy = spyOn(drawingsService, 'deleteDrawing').and.callThrough();

      expect(subject.deleteDrawing$).toBeObservable(
        
      );

    });

  describe('editDrawingName$', () => {
    it('should work', () => {
      spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('a|', {}));
      actions = hot('-a-|', { a: new EditDrawingName('drawingId', 'new name', 'old name') });

      expect(subject.convertDrawing$).toBeObservable(
        hot('---|')
      );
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
  });
});
