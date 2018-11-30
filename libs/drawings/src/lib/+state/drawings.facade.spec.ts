import { DrawingsFacade } from './drawings.facade';
import { LoadDrawings, ConvertDrawing, DeleteDrawing } from './drawings.actions';
import {
  DrawingsState,
  Drawing,
  initialState,
  drawingsReducer
} from './drawings.reducer';
import { of, interval } from 'rxjs';
import { mapTo } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { fakeAsync, tick } from '@angular/core/testing';

describe('DrawingsFacade', () => {
  let storeStub: Store<any>;
  
  beforeEach(() => {
    storeStub= <any> {
      select(selector: any) { }, 
      dispatch(action: any) { } 
    }
  });

  describe('loaded$', () => {
    it('should provide the loaded flag from state', () => {
      spyOn(storeStub, 'select').and.callFake((getLoadedSelector) => {
        return of(getLoadedSelector({ drawings: { loaded: true, list:[] } }))
      });

      const subject = new DrawingsFacade(storeStub);

      subject.loaded$.subscribe(loaded => {
        expect(loaded).toEqual(true);
      });
    });
  });

  describe('allDrawings$', () => {
    it('should provide drawings list selected from state', () => {
      
      const stateDrawings = ['A', 'B'];
      spyOn(storeStub, 'select').and.callFake((getAllDrawingsSelector) => {
        return of(getAllDrawingsSelector({ drawings: { loaded: true, list: stateDrawings } }))
      });
      
      const subject = new DrawingsFacade(storeStub);

      subject.allDrawings$.subscribe(drawings => {
        expect(drawings).toBe(<any>stateDrawings, 'unexpected drawings list state selected');
      });
    });
  });

  describe('LoadAll', () => {
    it('should dispatch a load drawings action with the selected estimate id', ()=> {
      spyOn(storeStub, 'select').and.returnValue(of({ id: 'estimate-id-1'}));
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub)
      
      subject.loadAll();
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(LoadDrawings));
      expect((<LoadDrawings>action).estimateId).toEqual('estimate-id-1');
    });

    it('should not dispatch a load drawings action when there is no selected estimate', ()=> {
      spyOn(storeStub, 'select').and.returnValue(of());
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub)
      
      subject.loadAll();

      expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should only ever dispatch a single LoadDrawings action', fakeAsync(() => {
      spyOn(storeStub, 'select').and.returnValue(interval(10).pipe(mapTo({id: 1})));
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub)

      subject.loadAll();
      tick(30);
      
      expect(dispatchSpy.calls.count()).toEqual(1, 'unexpected number of calls');
    }));
  });

  describe('convertDrawing', () => {
    it('should dispatch a ConvertDrawing action', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub)
    
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf');
    
      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(ConvertDrawing));
      expect((<ConvertDrawing>action).drawingId).toEqual('drawing-id-aaa');
      expect((<ConvertDrawing>action).filename).toEqual('filename.pdf');
    });

    describe('deleteDrawing', () => {
      it('should dispatch a DeleteDrawing action', () => {

        const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
        const subject = new DrawingsFacade(storeStub)
      
        subject.deleteDrawing('drawing-id-aaa');
      
        const action = dispatchSpy.calls.first().args[0];
        expect(action).toEqual(jasmine.any(DeleteDrawing));
        expect((<DeleteDrawing>action).drawingId).toEqual('drawing-id-aaa');
        
      });
    });
  });
});
