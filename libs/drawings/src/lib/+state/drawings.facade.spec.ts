import { DrawingsFacade } from './drawings.facade';
import { LoadDrawings, ConvertDrawing, EditDrawingName, DeleteDrawing, EditDrawingOrder, LoadDrawingScales, SelectDrawing, ClearSelectedDrawing, EditDrawingRotation, EditDrawingScale, SelectDrawingScale, SetCalibratedDrawingScale, SaveCalibratedDrawingScale } from './drawings.actions';
import { Drawing } from '../models/drawing-model';
import { of, EMPTY } from 'rxjs';
import { Store } from '@ngrx/store';
import { drawingsQuery } from './drawings.selectors';
import { StateService } from '../application-services/state.service';
import { Scale } from '../models/scale-model';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { TestBed } from '@angular/core/testing';



describe('DrawingsFacade', () => {
  let storeStub: Store<any>;
  const stateService: StateService = <any>{};

  beforeEach(() => {
    storeStub = <any>{
      select(selector: any) { return EMPTY; },
      dispatch(action: any) { }
    }

    const stateStub : StateService = <any>{
      selectedEstimateId$: EMPTY,
      hideSystems$: EMPTY
    }

    TestBed.configureTestingModule({
      providers: [
        {
          provide: StateService, useFactory: () => stateStub
        }
      ]
    })
      .compileComponents();

  });

  describe('takeoffLink$', () => {
    it('should provide /ticksheet link when there are no digital drawings.', () => {
      const drawingsStateService = TestBed.inject(StateService);
      drawingsStateService.selectedEstimateId$ = of('');
      drawingsStateService.hideSystems$ = of(true);

      const estimate : Estimate = <any>{
        physicalDrawings : [{id: 'id', name: 'name', code: 'code'}]
      }

      drawingsStateService.selectedEstimate$ = of(estimate);

      spyOn(storeStub, 'select').and.callFake((selector) => {
        if (selector === drawingsQuery.getAllDrawings) {
          return of([])
        }

        return EMPTY;
      });

      const subject = new DrawingsFacade( storeStub, drawingsStateService );
      
      const emissions = [];
      subject.takeoffLink$.subscribe(v => emissions.push(v));
           
      const result  = emissions[0];
      expect(result).toEqual('/ticksheet');
    });

    it('should provide /takeoff link when there are digital drawings.', () => {
      const drawingsStateService = TestBed.inject(StateService);
      drawingsStateService.selectedEstimateId$ = of('estimate-id-1');
      drawingsStateService.hideSystems$ = of(true);

      const estimate : Estimate = <any>{
        physicalDrawings : []
      }

      drawingsStateService.selectedEstimate$ = of(estimate);

      spyOn(storeStub, 'select').and.callFake((selector) => {
        if (selector === drawingsQuery.getAllDrawings) {
          return of([{ estimateId: 'estimate-id-1' , isDigitalDrawing: true }])
        }

        return EMPTY;
      });

      const subject = new DrawingsFacade( storeStub, drawingsStateService );
      
      const emissions = [];
      subject.takeoffLink$.subscribe(v => emissions.push(v));
           
      const result  = emissions[0];
      expect(result).toEqual('/takeoff');
    });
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

  describe('loadAllScales', () => {
    it('should dispatch a LoadDrawingScales action', () => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, stateService);

      subject.loadAllScales();

      expect(dispatchSpy).toHaveBeenCalledWith(new LoadDrawingScales());
    });
  });

  describe('selectDrawing', () => {
    it('should dispatch a SelectDrawing action', () => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, stateService);

      subject.selectDrawing('abc123');

      expect(dispatchSpy).toHaveBeenCalledWith(new SelectDrawing('abc123'));
    });
  });

  describe('clearSelectedDrawing', () => {
    it('should dispatch a ClearSelectedDrawing action', () => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, stateService);

      subject.clearSelectedDrawing();

      expect(dispatchSpy).toHaveBeenCalledWith(new ClearSelectedDrawing());
    });
  });

  describe('editDrawingRotation', () => {
    it('should dispatch a EditDrawingRotation action', () => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, stateService);

      subject.editDrawingRotation('','','');

      expect(dispatchSpy).toHaveBeenCalledWith(new EditDrawingRotation('','',''));
    });
  });

  describe('editDrawingScale', () => {
    it('should dispatch a EditDrawingScale action', () => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, stateService);

      subject.editDrawingScale('','','');

      expect(dispatchSpy).toHaveBeenCalledWith(new EditDrawingScale('','',''));
    });
  });

  describe('selectDrawingScale', () => {
    it('should dispatch a SelectDrawingScale action', () => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, stateService);

      subject.selectDrawingScale('abc123');

      expect(dispatchSpy).toHaveBeenCalledWith(new SelectDrawingScale('abc123'));
    });
  });

  describe('setCalibratedDrawingScale', () => {
    it('should dispatch a SetCalibratedDrawingScale action', () => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, stateService);

      subject.setCalibratedDrawingScale({id: 'abc123'});

      expect(dispatchSpy).toHaveBeenCalledWith(new SetCalibratedDrawingScale({id: 'abc123'}));
    });
  });

  describe('saveCalibratedDrawingScale', () => {
    it('should dispatch a SaveCalibratedDrawingScale action', () => {
      stateService.selectedEstimateId$ = of('estimate-id-1');
      stateService.isSelectedEstimateImperial$ = of(true);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const subject = new DrawingsFacade(storeStub, stateService);

      subject.saveCalibratedDrawingScale({id: 'abc123'});

      expect(dispatchSpy).toHaveBeenCalledWith(new SaveCalibratedDrawingScale({id: 'abc123'}));
    });
  });

  it('should set alive to false when destroyed', () => {
    stateService.selectedEstimateId$ = of('estimate-id-1');
    stateService.isSelectedEstimateImperial$ = of(true);

    const subject = new DrawingsFacade(storeStub, stateService);

    subject.ngOnDestroy();
    expect(subject.alive).toBeFalsy();
  });

});
