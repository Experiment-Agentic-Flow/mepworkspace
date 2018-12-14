import { DrawingsFacade } from './drawings.facade';
import { LoadDrawings, ConvertDrawing, EditDrawingName, DeleteDrawing } from './drawings.actions';
import { Drawing } from '../models/drawing-model';
import { of, interval, empty } from 'rxjs';
import { mapTo } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { fakeAsync, tick } from '@angular/core/testing';
import { EstimatesState } from '@hcworkspace/persist';

describe('DrawingsFacade', () => {
  let storeStub: Store<any>;
  
  beforeEach(() => {
    storeStub= <any> {
      select(selector: any) { return empty() }, 
      dispatch(action: any) { } 
    }
  });

  describe('loaded$', () => {
    it('should provide the loaded flag from state', () => {
      spyOn(storeStub, 'select').and.callFake((getLoadedSelector) => {
        return of(getLoadedSelector({
          drawings: { loaded: true, drawingsList:[] },
          estimates: <EstimatesState>{ loaded: true, selectedId: 'estimate-1', estimateList: [
            { estimateid: 'estimate-1' }
          ]}
        }))
      });

      const subject = new DrawingsFacade(storeStub);

      subject.loaded$.subscribe(loaded => {
        expect(loaded).toEqual(true);
      });
    });
  });

  describe('convertingDrawings$', () => {
    it('should provide a list of drawings being converted for the selected estimate', () => {
      const state = {
        drawings: { loaded: true, drawingsList: [], convertingList: [{ jobId: 'estimate-id-1' }, { jobId: 'estimate-id-2' }] },
        estimates: <EstimatesState>{ 
          loaded: true, 
          selectedId: 'estimate-id-1', 
          estimateList: [{ id: 'estimate-id-1' }]
        }
      }

      spyOn(storeStub, 'select').and.callFake((selectorFunction) => {
        return of(selectorFunction(state))
      });

      const subject = new DrawingsFacade(storeStub);

      subject.convertingDrawings$.subscribe(drawings => {
        expect(drawings).toEqual(<Drawing[]>[{ jobId: 'estimate-id-1' }]);
      });
  });
});

  describe('allDrawings$', () => {
    it('should provide drawings list selected from state', () => {
      spyOn(storeStub, 'select').and.callFake((selectorFunction) => {
        return of(selectorFunction({
          drawings: { loaded: true, drawingsList: [{ jobId: 'estimate-1' }] },
          estimates: <EstimatesState>{ loaded: true, selectedId: 'estimate-1', estimateList: [
            { id: 'estimate-1' }
          ]}
        }))
      });
      
      const subject = new DrawingsFacade(storeStub);

      subject.allDrawings$.subscribe(drawings => {
        expect(drawings).toEqual(<Drawing[]>[{ jobId: 'estimate-1' }]);
      });
    });

    it('should filter drawings list based on the selected estimate', () => {
      spyOn(storeStub, 'select').and.callFake((selectorFunction) => {
        return of(selectorFunction({
          drawings: { loaded: true, drawingsList: [{ jobId: 'estimate-1' }, { jobId: 'estimate-2' }] },
          estimates: <EstimatesState>{ loaded: true, selectedId: 'estimate-1', estimateList: [
            { id: 'estimate-1' }
          ]}
        }))
      });
      
      const subject = new DrawingsFacade(storeStub);

      subject.allDrawings$.subscribe(drawings => {
        expect(drawings).toEqual(<Drawing[]>[{ jobId: 'estimate-1' }]);
      });
    });
  });

  describe('LoadAll', () => {
    it('should dispatch a load drawings action', () => {
      spyOn(storeStub, 'select').and.returnValue(of({ id: 'estimate-id-1' }));
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub)
      
      subject.loadAll();
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(LoadDrawings));
    });

    it('should only ever dispatch a single LoadDrawings action', fakeAsync(() => {
      spyOn(storeStub, 'select').and.returnValue(interval(10).pipe(mapTo({id: 1})));
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub);

      subject.loadAll();
      tick(30);
      
      expect(dispatchSpy.calls.count()).toEqual(1, 'unexpected number of calls');
    }));
  });

  describe('convertDrawing', () => {
    it('should dispatch a ConvertDrawing action', () => {
      spyOn(storeStub, 'select').and.returnValue(of({ id: 'estimate-id-1'}));
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub)
    
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf');
    
      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(ConvertDrawing));
      expect((<ConvertDrawing>action).drawingId).toEqual('drawing-id-aaa');
      expect((<ConvertDrawing>action).filename).toEqual('filename.pdf');
      expect((<ConvertDrawing>action).estimateId).toEqual('estimate-id-1');
    });

    describe('deleteDrawing', () => {
      it('should dispatch a DeleteDrawing action', () => {

        const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
        const subject = new DrawingsFacade(storeStub)
      
        subject.deleteDrawing('drawing-id');
      
        const action = dispatchSpy.calls.first().args[0];
        expect(action).toEqual(jasmine.any(DeleteDrawing));
        expect((<DeleteDrawing>action).drawingId).toEqual('drawing-id');
        
      });
    });
  });

  describe('editDrawingName', () => {
    it('should dispatch an EditDrawingName action', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub);
    
      subject.editDrawingName('drawing-id', 'new name', 'old name');
    
      expect(dispatchSpy).toHaveBeenCalledWith(new EditDrawingName('drawing-id', 'new name', 'old name'));
    });
  });
});
