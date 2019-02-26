import { DrawingsFacade } from './drawings.facade';
import { LoadDrawings, ConvertDrawing, EditDrawingName, DeleteDrawing, EditDrawingOrder } from './drawings.actions';
import { Drawing } from '../models/drawing-model';
import { of, empty } from 'rxjs';
import { Store } from '@ngrx/store';
import { drawingsQuery } from './drawings.selectors';
import { DrawingsConfig } from '../config/drawings.config';


describe('DrawingsFacade', () => {
  let storeStub: Store<any>;
  let drawingsConfigStub: DrawingsConfig;

  beforeEach(() => {
    
    storeStub = <any> {
      select(selector: any) { return empty(); }, 
      dispatch(action: any) { } 
    }

    drawingsConfigStub = <any>{ getSelectedEstimateId() {  } };
  });

  describe('loaded$', () => {
    it('should provide the loaded flag from state', (done) => {
      spyOn(storeStub, 'select').and.callFake((getLoadedSelector) => {
        if(getLoadedSelector === drawingsQuery.getDrawingsLoaded) { return of(true) };
        
        return empty();
      });

      const subject = new DrawingsFacade(storeStub, drawingsConfigStub);

      subject.loaded$.subscribe(loaded => {
        expect(loaded).toEqual(true);
        done();
      });
    });
  });

  describe('convertingDrawings$', () => {
    it('should provide a list of drawings being converted for the selected estimate', (done) => {
      spyOn(storeStub, 'select').and.callFake((selector) => {
        if(selector === drawingsConfigStub.getSelectedEstimateId) { return of('estimate-id-1'); };
        if(selector === drawingsQuery.getConvertingDrawings) { return of([{ estimateId: 'estimate-id-1' }, { estimateId: 'estimate-id-2' }]) };

        return empty();
      });
      
      const subject = new DrawingsFacade(storeStub, drawingsConfigStub);
      
      subject.convertingDrawings$.subscribe(drawings => {
        expect(drawings).toEqual(<Drawing[]>[<any>{ estimateId: 'estimate-id-1' }]);
        done();
      });
    });
  });

  describe('allDrawings$', () => {
    it('should provide drawings list from state for the currently selected estimate', (done) => {

      spyOn(storeStub, 'select').and.callFake((selector) => {
        if(selector === drawingsConfigStub.getSelectedEstimateId) { return of('estimate-id-1'); };
        if(selector === drawingsQuery.getAllDrawings) {
          return of([{ estimateId: 'estimate-id-1' }, { estimateId: 'estimate-id-2' } ]) 
        }

        return empty();
      });
      
      const subject = new DrawingsFacade(storeStub, drawingsConfigStub);

      subject.allDrawings$.subscribe(drawings => {
        expect(drawings).toEqual(<Drawing[]>[{ estimateId: 'estimate-id-1' }]);
        done()
      });
    });
  });
    

  describe('LoadAll', () => {
    it('should dispatch a load drawings action', () => {
      
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, drawingsConfigStub)
      
      subject.loadAll();
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(LoadDrawings));
    });
  });

  describe('convertDrawing', () => {
    it('should dispatch a ConvertDrawing action', () => {
      spyOn(storeStub, 'select').and.returnValue(of('estimate-id-1'));
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub,drawingsConfigStub)

      subject.convertDrawing('convert-id', 'filename.pdf');

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(ConvertDrawing));
      expect((<ConvertDrawing>action).convertId).toEqual('convert-id');
      expect((<ConvertDrawing>action).filename).toEqual('filename.pdf');
      expect((<ConvertDrawing>action).estimateId).toEqual('estimate-id-1');
    });

    describe('deleteDrawing', () => {
      it('should dispatch a DeleteDrawing action', () => {

        const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
        const subject = new DrawingsFacade(storeStub, drawingsConfigStub)
      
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
      const subject = new DrawingsFacade(storeStub, drawingsConfigStub);
    
      subject.editDrawingName('drawing-id', 'new name', 'old name');

      expect(dispatchSpy).toHaveBeenCalledWith(new EditDrawingName('drawing-id', 'new name', 'old name'));
    });
  });

  describe('editDrawingOrder', () => {
    it('should dispatch an EditDrawingOrder action', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new DrawingsFacade(storeStub, drawingsConfigStub);
    
      subject.editDrawingOrder('drawing-id', 2, 1);

      expect(dispatchSpy).toHaveBeenCalledWith(new EditDrawingOrder('drawing-id', 2, 1));
    });
  });
});
