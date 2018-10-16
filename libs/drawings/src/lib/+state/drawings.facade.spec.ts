import { DrawingsFacade } from './drawings.facade';
import { LoadDrawings } from './drawings.actions';
import { DrawingsState } from './drawings.reducer';
import { of, interval } from 'rxjs';
import { mapTo } from 'rxjs/operators';
import { Store, MemoizedSelector } from '@ngrx/store';

let drawings: DrawingsState;

describe('DrawingsFacade', () => {
  let storeStub: Store<any>;
  let dispatchSpy: any;
  let drawingStateStub: any;
  beforeEach(() => {
    drawingStateStub = { drawings: { loaded: true, list:['A','B'] } }
    storeStub= <any> {
      select(selector: any) { return of(selector(drawingStateStub)); ; }, 
      dispatch(action: any) { } 
    }

    dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
  });

  describe('loaded$', () => {
    
    it('should provide the loaded flag from state', () => {
      spyOn(storeStub, 'select').and.callThrough();
      let facade = new DrawingsFacade(storeStub);
      
      facade.loaded$.subscribe(loaded => {
        expect(loaded).toEqual(drawingStateStub.drawings.loaded);
      });
    });
  });

  describe('allDrawings$', () => {
    it('should provide drawings list from state', () => {
      spyOn(storeStub, 'select').and.callThrough();
      let facade = new DrawingsFacade(storeStub);
      
      facade.allDrawings$.subscribe(drawings => {
        expect(drawings.length).toEqual(drawingStateStub.drawings.list.length);
      });
    });
  });

  describe('LoadAll', () => {
    it('should dispatch a load drawings action', ()=> {
      spyOn(storeStub, 'select').and.returnValue(of({ id: 1}));
      let facade = new DrawingsFacade(storeStub)
      
      facade.loadAll();
      
      let args = dispatchSpy.calls.first().args[0];
      expect(args).toEqual(jasmine.any(LoadDrawings));
    });

    it('should dispatch a load drawings action with the expected id', ()=> {
      spyOn(storeStub, 'select').and.returnValue(of({ id: 1}));
      let facade = new DrawingsFacade(storeStub)
      
      facade.loadAll();
      
      let args = dispatchSpy.calls.first().args[0];
      expect(args['payload']).toEqual(1);
    });

    it('should not dispatch a load drawings action when there is no selected estimate', ()=> {
      spyOn(storeStub, 'select').and.returnValue(of());
      let facade = new DrawingsFacade(storeStub)
      
      facade.loadAll();

      expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should only ever dispatch a single load drawings action', async(done) => {
      spyOn(storeStub, 'select').and.returnValue(interval(10).pipe(mapTo({id: 1})));
      let facade = new DrawingsFacade(storeStub)
      
      facade.loadAll();
      
      setTimeout(() => {
        expect(dispatchSpy.calls.count(1)).toEqual(1);
        done();
      }, 30);
    });
  });
});
