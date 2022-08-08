import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { cold } from 'jasmine-marbles';
import { Observable, of, throwError } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { DrawingViewerStore } from './drawing-viewer.component.store';

describe('DrawingViewerStore', () => {
  let annotationsServiceStub: AnnotationsService = <any>{
    loadAnnotationsForDrawing() {},
  };

  let stateServiceStub: StateService = <any>{
    getDrawingsForEstimate(): Observable<any> {
      return of([<Drawing>{ id: 'test-drawing' }]);
    },
  };

  const toastServiceStub = <any>{
    error() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DrawingViewerStore,
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
    expect(service).toBeTruthy();
  });

  describe('selectors', () => {
    it('drawingsList$ should return list of drawings from state', (done) => {
      const drawingViewerStore: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.setState(<any>{ drawingsList: [] });

      const drawingsList = [<any>{ id: 'test' }];
      drawingViewerStore.setState(<any>{ drawingsList: drawingsList });

      drawingViewerStore.drawingsList$.subscribe((drawingsList) => {
        expect(drawingsList).toEqual(drawingsList);
        done();
      });
    });

    it('selectedDrawingId$ should return selectedDrawingId from state', (done) => {
      const drawingViewerStore: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.setState(<any>{ selectedDrawingId: null });

      const selectedDrawingId = 'test';
      drawingViewerStore.setState(<any>{ selectedDrawingId: 'test' });

      drawingViewerStore.selectedDrawingId$.subscribe((drawingId) => {
        expect(drawingId).toEqual(selectedDrawingId);
        done();
      });
    });

    it('selectedDrawing$ should return selectedDrawing from state', (done) => {
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.setState(<any>{ drawingsList: [], selectedDrawing: null });
      const selectedDrawing = <any>{ id: 'test' };

      drawingViewerStore.setState(<any>{
        drawingsList: [{ id: 'test' }],
        selectedDrawing: selectedDrawing,
        selectedDrawingId: 'test',
      });

      drawingViewerStore.selectedDrawing$.subscribe((drawing) => {
        expect(drawing).toEqual(selectedDrawing);
        done();
      });
    });
  });

  describe('effects', () => {
    describe('loadDrawingsForEstimate', () => {
      it('should call service and get drawings list from state ', (done) => {
        const drawingViewerStore: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
        drawingViewerStore.setState(<any>{ drawingsList: [] });

        const stateService: StateService = TestBed.inject(StateService);
        const serviceSpy = spyOn(stateService, 'getDrawingsForEstimate').and.returnValue(
          of<any>([{ id: 'A' }, { id: 'B' }])
        );

        drawingViewerStore.loadDrawingsForEstimate('test');
        drawingViewerStore.updateDrawings(<any>[{ id: 'A' }, { id: 'B' }]);

        drawingViewerStore.state$.subscribe((state) => {
          expect(state.drawingsList.length).toBe(2);
          done();
        });
        expect(serviceSpy).toHaveBeenCalled();
      });

      it('should call service and throw an error when service fails', () => {
        const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

        const stateService: StateService = TestBed.inject(StateService);
        const serviceSpy = spyOn(stateService, 'getDrawingsForEstimate').and.returnValue(of<any>(throwError('error')));

        service.loadDrawingsForEstimate('test');
        expect(serviceSpy).toHaveBeenCalled();
      });

      it('should call error from toast service', () => {
        const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

        const stateService: StateService = TestBed.inject(StateService);
        spyOn(stateService, 'getDrawingsForEstimate').and.returnValue(cold('#', {}, 'error!'));
        const toastService = TestBed.inject(ToastService);
        spyOn(toastService, 'error');
        service.loadDrawingsForEstimate('test');
        expect(stateService.getDrawingsForEstimate).toHaveBeenCalled();
      });
    });
  });

  describe('reducers', () => {
    it('should update selected drawing to the store', (done) => {
      const drawingViewerStore: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.setState(<any>{ selectedDrawingId: null });

      drawingViewerStore.updateSelectedDrawing('test');

      drawingViewerStore.state$.subscribe((state) => {
        expect(state.selectedDrawingId).toBe('test');
        done();
      });
    });

    it('should add drawings to the store', (done) => {
      const drawingViewerStore: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.setState(<any>{ drawingsList: [] });

      drawingViewerStore.updateDrawings(<any>[{ id: 'test-drawing' }]);

      drawingViewerStore.state$.subscribe((state) => {
        expect(state.drawingsList.length).toBe(1);
        done();
      });
    });
  });
});
