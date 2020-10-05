import { TestBed } from '@angular/core/testing';
import { Observable, throwError, of, EMPTY, ReplaySubject } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold, getTestScheduler } from '@nrwl/angular/testing';
import { DrawingsEffects } from './drawings.effects';
import {
  LoadDrawings, DrawingsLoaded, ConvertDrawing, ConvertDrawingError, DrawingsLoadError, EditDrawingName, EditDrawingNameError,
  ConvertDrawingSuccess, DeleteDrawing, DeleteDrawingSuccess, EditDrawingOrder, EditDrawingOrderError, LoadDrawingScales, DrawingScalesLoadError, EditDrawingScale, EditDrawingScaleError, EditDrawingRotation, EditDrawingRotationError, SaveCalibratedDrawingScaleError, SaveCalibratedDrawingScale
} from './drawings.actions';
import { DrawingsService } from '../services/drawings.service';
import { DrawingsConfig } from '../../../../hcui/drawings/data-access/src/lib/config/drawings.config';
import { ToastService } from '@hcworkspace/utils-common';
import { ScalesService } from '../services/scales.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StateService } from '../../../../hcui/drawings/feature/src/lib/application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { Scale } from '../models/scale-model';

describe('DrawingsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const scalesServiceStub = <any>{
      getScalesForTenant() { },
      saveScale() {}
    };

    const drawingsServiceStub = <any>{
      getDrawingsForEstimate(id: string) {  },
      convertDrawing() { },
      deleteDrawing(drawingId: string) {  },
      updateDrawingName() {  },
      updateDrawingOrder() {  },
      updateDrawingScale() {  },
      updateDrawingRotation() {  }
    };

    const toastServiceStub = <any>{
      error(message: string) { }
    }

    const drawingsConfig = <any>{
      estimateIdSelector() { return 'estimate-id'; }
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate() { },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    const initialState = {
      estimates: {
        estimateList: [<any>{ id: 'id112', status: 'Pending', measurementSystem: 'US' }],
        selectedId: 'id112'
      },

      drawings: [{ selectedId: '123' }]
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        DrawingsEffects,
        DataPersistence,
        { provide: DrawingsConfig, useValue: {} },
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: DrawingsConfig, useFactory: () => drawingsConfig },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: StateService, useValue: {} },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        provideMockStore({ initialState }),
        provideMockActions(() => actions$)
      ]
    });
  });

  describe('loadDrawings$', () => {
    it('should return a drawings loaded action with a payload of drawings for the specified id', () => {
      actions$ = of(new LoadDrawings());

      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('estimate-id');

      const drawingsService: DrawingsService = TestBed.get(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);

      const emissions = [];
      subject.loadDrawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([new DrawingsLoaded(<any>jasmine.arrayContaining([{ id: 'A', isDigitalDrawing: true }, { id: 'B', isDigitalDrawing: true }]))]);
    });

    it('should append the no drawing placeholder', () => {
      actions$ = of(new LoadDrawings());
      const translocoService: TranslocoService = TestBed.get(TranslocoService);
      const spy = spyOn(translocoService, 'translate')

      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('estimate-id');

      const drawingsService: DrawingsService = TestBed.get(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);

      const emissions = [];
      subject.loadDrawings$.subscribe(v => emissions.push(v));

      expect(spy).toHaveBeenCalled();
      expect(emissions).toEqual([
        new DrawingsLoaded(<any>jasmine.arrayContaining([{
          id: 'estimate-id',
          estimateId: 'estimate-id',
          name: translocoService.translate('ticksheet.noDrawing'),
          imagePath: 'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3C/svg%3E',
          isDigitalDrawing: false,

          order: 1000000
        }]))
      ]);
    });

    it('should handle errors by returning a drawings load error action and notify the user', () => {
      actions$ = hot('a', { a: new LoadDrawings() });

      const stateService: StateService = TestBed.get(StateService);
      stateService.selectedEstimateId$ = of('estimate-id');

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.returnValue(throwError('error loading drawings'));

      const toastServiceStub = TestBed.get(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => {});

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      expect(subject.loadDrawings$).toBeObservable(
        hot('a', { a: new DrawingsLoadError('error loading drawings') })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('convertDrawing$', () => {
    it('should emit LoadDrawings and ConvertDrawingSuccess actions with the payload of the converted drawing Id ', () => {
      actions$ = hot('-a', { a: new ConvertDrawing('convert-id', 'filename', 'estimate-id') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('-b|', { b: 'estimate-id' }));

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      expect(subject.convertDrawing$).toBeObservable(
        hot('--(ab)', { a: new LoadDrawings(), b: new ConvertDrawingSuccess('convert-id') })
      );
    });

    it('should provide a message to the user when an error occurs', () => {
      actions$ = hot('a', { a: new ConvertDrawing('convert-id', 'filename.pdf', 'estimate-id') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('#', {}, 'error!'));

      const toastServiceStub = TestBed.get(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => {});

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      expect(subject.convertDrawing$).toBeObservable(
        hot('a', { a: new ConvertDrawingError('error!', 'convert-id') })
      );

      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a ConvertDrawingError when an error occurs', () => {
      actions$ = hot('a', { a: new ConvertDrawing('convert-id', 'filename.pdf', 'estimate-id') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('#', {}, 'error!'));

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      expect(subject.convertDrawing$).toBeObservable(
        hot('a', { a: new ConvertDrawingError('error!', 'convert-id') })
      );
    });
  });

  describe('deleteDrawing', () => {
    it('should call the service to delete the drawing', () => {

      actions$ = hot('a', { a: new DeleteDrawing('drawing-id') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      const drawingServiceSpy = spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      subject.deleteDrawing$.subscribe();
      getTestScheduler().flush();

      expect(drawingServiceSpy).toHaveBeenCalledWith('drawing-id');

    });

    it('should emit a DeleteDrawingSuccess action on success', () => {

      actions$ = hot('a', { a: new DeleteDrawing('drawing-id') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      expect(subject.deleteDrawing$).toBeObservable(hot('a', { a: new DeleteDrawingSuccess() }));
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', { a: new DeleteDrawing('drawing-id') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.get(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      subject.deleteDrawing$.subscribe();
      getTestScheduler().flush();
      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a LoadDrawings action on failure', () => {
      actions$ = hot('-a-', { a: new DeleteDrawing('drawing-id') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('#|', 'error'));

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      expect(subject.deleteDrawing$).toBeObservable(hot('-(a|)', { a: new LoadDrawings() }));

    });
  });

  describe('editDrawingName$', () => {
    it('should call updateDrawing with correct params', () => {
      actions$ = hot('a', { a: new EditDrawingName('drawingId', 'new name', 'old name') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      subject.editDrawingName$.subscribe();
      getTestScheduler().flush();

      expect(updateSpy).toHaveBeenCalledWith('drawingId', 'new name');
    });

    it('should return a RevertDrawingName action on error', () => {
      actions$ = hot('a', { a: new EditDrawingName('drawingId', 'new name', 'old name') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);

      expect(subject.editDrawingName$).toBeObservable(hot('a', { a: new EditDrawingNameError('drawingId', 'old name') }));
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', { a: new EditDrawingName('drawing-id', 'new name', 'old name') });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.get(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      subject.editDrawingName$.subscribe(()=>{}, ()=>{});

      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingOrder$', () => {
    it('it should call the drawings service to update the order with the correct values', () => {
      actions$ = hot('a', { a: new EditDrawingOrder('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingOrder').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);

      expect(subject.editDrawingOrder$).toBeObservable(hot('-'));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', 2);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: new EditDrawingOrder('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingOrder').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.get(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      expect(subject.editDrawingOrder$).toBeObservable(hot('a', { a: new EditDrawingOrderError('drawing-a', 1) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingScale$', () => {
    it('it should call the drawings service to update the scale with the correct values', () => {
      actions$ = hot('a', { a: new EditDrawingScale('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);

      expect(subject.editDrawingScale$).toBeObservable(hot('-'));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', 2);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: new EditDrawingScale('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingScale').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.get(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: new EditDrawingScaleError('drawing-a', 1) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingRotation$', () => {
    it('it should call the drawings service to update the rotation with the correct values', () => {
      actions$ = hot('a', { a: new EditDrawingRotation('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingRotation').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);

      expect(subject.editDrawingRotation$).toBeObservable(hot('-'));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', 2);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: new EditDrawingRotation('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.get(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingRotation').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.get(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      expect(subject.editDrawingRotation$).toBeObservable(hot('a', { a: new EditDrawingRotationError('drawing-a', 1) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });


  describe('loadScales$', () => {
    it('should call load drawing scales', () => {
      const scalesService: ScalesService = TestBed.get(ScalesService);
      scalesService.getScalesForTenant = jasmine.createSpy('getScalesForTenant').and.returnValue(EMPTY);
      actions$ = hot('-a-|', { a: new LoadDrawingScales() });

      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      subject.loadDrawingScales$.subscribe(() =>{}, ()=>{});
      getTestScheduler().flush();
      expect(scalesService.getScalesForTenant).toHaveBeenCalled();
    });

    it('should handle errors by returning a DrawingScalesLoadError action and notify the user', () => {
      const scalesService: ScalesService = TestBed.get(ScalesService);
      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      scalesService.getScalesForTenant = () => throwError('error loading drawing scales');
      actions$ = hot('a', { a: new LoadDrawingScales() });
      expect(subject.loadDrawingScales$).toBeObservable(
        hot('a', { a: new DrawingScalesLoadError('error loading drawing scales') })
      );
    });
  });

  describe('saveCalibratedDrawingScales$', () => {
    it('should call saveScale()', () => {
      const scalesService: ScalesService = TestBed.get(ScalesService);
      const scaleStub: Scale = { id: 'abc123' };
      const saveSpy = spyOn(scalesService, 'saveScale').and.returnValue(cold('a|', {}));

      actions$ = hot('a', { a: new SaveCalibratedDrawingScale(scaleStub) });
      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      subject.saveCalibratedDrawingScales$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith(scaleStub);
      expect(subject.saveCalibratedDrawingScales$).toBeObservable(hot('-'));
    });

    it('should handle errors by returning a SaveCalibratedDrawingScaleError action and notify the user', () => {
      const scalesService: ScalesService = TestBed.get(ScalesService);
      const subject: DrawingsEffects = TestBed.get(DrawingsEffects);
      const scaleStub: Scale = { id: 'abc123' };
      const expected = 'error saving drawing scales';
      scalesService.saveScale = () => throwError(expected);

      actions$ = hot('a', { a: new SaveCalibratedDrawingScale(scaleStub)});

      expect(subject.saveCalibratedDrawingScales$).toBeObservable(
        hot('a', { a: new SaveCalibratedDrawingScaleError(expected) })
      );
    });
  });
});
