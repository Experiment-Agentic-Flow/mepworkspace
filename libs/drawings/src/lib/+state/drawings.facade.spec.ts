import { DrawingsFacade } from './drawings.facade';
import { LoadDrawings, ConvertDrawing, EditDrawingName, DeleteDrawing, EditDrawingOrder } from './drawings.actions';
import { Drawing } from '../models/drawing-model';
import { of, empty, EMPTY } from 'rxjs';
import { Store } from '@ngrx/store';
import { drawingsQuery } from './drawings.selectors';
import { StateService } from '../application-services/state.service';
import { Scale } from '../models/scale-model';



describe('DrawingsFacade', () => {
  let storeStub: Store<any>;
  const stateService: StateService = <any>{};

  beforeEach(() => {
    storeStub = <any>{
      select(selector: any) { return EMPTY; },
      dispatch(action: any) { }
    }
     
  });

  describe('loaded$', () => {
    it('should provide the loaded flag from state', (done) => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      spyOn(storeStub, 'select').and.callFake((getLoadedSelector) => {
        if (getLoadedSelector === drawingsQuery.getDrawingsLoaded) { return of(true) };

        return EMPTY
      });

      const subject = new DrawingsFacade(storeStub, stateService);

      subject.loaded$.subscribe(loaded => {
        expect(loaded).toEqual(true);
        done();
      });
    });
  });

  describe('selectedId$', () => {
    it('should provide the selected drawingId from state', (done) => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      spyOn(storeStub, 'select').and.callFake((getSelectedDrawingSelector) => {
        if (getSelectedDrawingSelector === drawingsQuery.getSelectedId) { return of('123') };

        return EMPTY
      });

      const subject = new DrawingsFacade(storeStub, stateService);

      subject.selectedId$.subscribe(selectedDrawingId => {
        expect(selectedDrawingId).toEqual('123');
        done();
      });
    });
  });

  describe('convertingDrawings$', () => {
    it('should provide a list of drawings being converted for the selected estimate', (done) => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);
      spyOn(storeStub, 'select').and.callFake((selector) => {
        if (selector === drawingsQuery.getConvertingDrawings) { return of([{ estimateId: 'estimate-id-1' }, { estimateId: 'estimate-id-2' }]) };

        return EMPTY;
      });

      const subject = new DrawingsFacade(storeStub, stateService);

      subject.convertingDrawings$.subscribe(drawings => {
        expect(drawings).toEqual(<Drawing[]>[<any>{ estimateId: 'estimate-id-1' }]);
        done();
      });
    });
  });

  describe('allDrawings$', () => {
    it('should provide drawings list from state for the currently selected estimate', (done) => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);
      spyOn(storeStub, 'select').and.callFake((selector) => {
        if (selector === drawingsQuery.getAllDrawings) {
          return of([{ estimateId: 'estimate-id-1' }, { estimateId: 'estimate-id-2' }])
        }

        return EMPTY;
      });

      const subject = new DrawingsFacade(storeStub, stateService);

      subject.allDrawings$.subscribe(drawings => {
        expect(drawings).toEqual(<Drawing[]>[{ estimateId: 'estimate-id-1' }]);
        done()
      });
    });
  });


  describe('allScales$', () => {
   it('should provide all scales for the estimate', (done) => {

    const calculatedScale1 = {
      identifier: {},
      screenLength: 0,
      drawingLength: 0,
      screenUoM: { id: '', name: '', abbreviation: '', isMetric: true },
      drawingUoM: { id: '', name: '', abbreviation: '', isMetric: true },
      name: '',
      id: '',
      drawingId: '123',
      order: 0,
      scaleType: 1
    }

    let scalelist: Scale[] = new Array<Scale>();

    scalelist.push(calculatedScale1);

      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(false);
     
      spyOn(storeStub, 'select').and.callFake((selector) => {
        if (selector === drawingsQuery.getAllScales) {
          return of(scalelist)
        }
        if (selector === drawingsQuery.getSelectedId) {
          return of('123')
         }

        return EMPTY;
      });

    const subject = new DrawingsFacade(storeStub, stateService);

    subject.allScales$.subscribe(scales => {
      expect(scales).toEqual(<Scale[]>(scalelist));

      done()
    });
  });
 

describe('LoadAll', () => {
  it('should dispatch a load drawings action', () => {
    stateService.selectedEstimateId$ = of('estimate-id-1');
    stateService.isSelectedEstimateImperial$ = of(true);

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new DrawingsFacade(storeStub, stateService)

    subject.loadAll();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(LoadDrawings));
  });
});

describe('convertDrawing', () => {
  it('should dispatch a ConvertDrawing action', () => {
    stateService.selectedEstimateId$ = of('estimate-id-1');
    stateService.isSelectedEstimateImperial$ = of(true);

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new DrawingsFacade(storeStub, stateService)

    subject.convertDrawing('convert-id', 'filename.pdf');

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(ConvertDrawing));
    expect((<ConvertDrawing>action).convertId).toEqual('convert-id');
    expect((<ConvertDrawing>action).filename).toEqual('filename.pdf');
    expect((<ConvertDrawing>action).estimateId).toEqual('estimate-id-1');
  });

  describe('deleteDrawing', () => {
    it('should dispatch a DeleteDrawing action', () => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, stateService)

      subject.deleteDrawing('drawing-id');

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(DeleteDrawing));
      expect((<DeleteDrawing>action).drawingId).toEqual('drawing-id');
    });
  });
});

describe('editDrawingName', () => {
  it('should dispatch an EditDrawingName action', () => {
    stateService.selectedEstimateId$ = of('estimate-id-1');
    stateService.isSelectedEstimateImperial$ = of(true);

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new DrawingsFacade(storeStub, stateService);

    subject.editDrawingName('drawing-id', 'new name', 'old name');

    expect(dispatchSpy).toHaveBeenCalledWith(new EditDrawingName('drawing-id', 'new name', 'old name'));
  });
});

describe('editDrawingOrder', () => {
  it('should dispatch an EditDrawingOrder action', () => {
    stateService.selectedEstimateId$ = of('estimate-id-1');
    stateService.isSelectedEstimateImperial$ = of(true);

    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = new DrawingsFacade(storeStub, stateService);

    subject.editDrawingOrder('drawing-id', 2, 1);

    expect(dispatchSpy).toHaveBeenCalledWith(new EditDrawingOrder('drawing-id', 2, 1));
  });
});
});
});
 
