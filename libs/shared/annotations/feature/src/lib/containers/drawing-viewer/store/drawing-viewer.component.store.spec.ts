import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';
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
    allDrawings$: of()
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DrawingViewerStore,
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ],
    });
  });

  it('should be created', () => {
    const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
    expect(service).toBeTruthy();
  });

  describe('selectors', () => {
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
      drawingViewerStore.setState(<any>{ selectedDrawing: null });
      const selectedDrawing = <any>{ id: 'test' };
      drawingViewerStore.allDrawings = [{ id: 'test' }] as Drawing[];

      drawingViewerStore.setState(<any>{
        selectedDrawing: selectedDrawing,
        selectedDrawingId: 'test',
      });

      drawingViewerStore.selectedDrawing$.subscribe((drawing) => {
        expect(drawing).toEqual(selectedDrawing);
        done();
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
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      const drawingViewerStore: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
      const subSpy = spyOn(drawingViewerStore.unsubscribe, 'next');

      drawingViewerStore.ngOnDestroy();

      expect(subSpy).toHaveBeenCalled();
    });
  });
});
