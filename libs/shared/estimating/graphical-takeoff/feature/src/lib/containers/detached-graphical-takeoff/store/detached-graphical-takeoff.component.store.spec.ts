import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { DetachedGraphicalTakeoffStore } from './detached-graphical-takeoff.component.store';

describe('DrawingViewerStore', () => {
  let annotationsServiceStub: AnnotationsService = <any>{
    loadAnnotationsForDrawing() {},
  };

  let stateServiceStub: StateService = <any>{
    getDrawingsForEstimate(): Observable<any> {
      return of([<Drawing>{ id: 'test-drawing' }]);
    },
    allActiveDrawings$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        DetachedGraphicalTakeoffStore,
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const service: DetachedGraphicalTakeoffStore = TestBed.inject(DetachedGraphicalTakeoffStore);
    expect(service).toBeTruthy();
  });

  describe('selectors', () => {
    it('selectedDrawingId$ should return selectedDrawingId from state', (done) => {
      const drawingViewerStore: DetachedGraphicalTakeoffStore = TestBed.inject(DetachedGraphicalTakeoffStore);
      drawingViewerStore.setState(<any>{ selectedDrawingId: null });

      const selectedDrawingId = 'test';
      drawingViewerStore.setState(<any>{ selectedDrawingId: 'test' });

      drawingViewerStore.selectedDrawingId$.subscribe((drawingId) => {
        expect(drawingId).toEqual(selectedDrawingId);
        done();
      });
    });

    it('selectedDrawing$ should return selectedDrawing from state', (done) => {
      const stateService = TestBed.inject(StateService);
      stateService.allActiveDrawings$ = of([{ id: 'test' }] as Drawing[]);

      const selectedDrawing = <any>{ id: 'test' };
      const drawingViewerStore = TestBed.inject(DetachedGraphicalTakeoffStore);
      drawingViewerStore.setState(<any>{ selectedDrawing: null });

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
      const drawingViewerStore: DetachedGraphicalTakeoffStore = TestBed.inject(DetachedGraphicalTakeoffStore);
      drawingViewerStore.setState(<any>{ selectedDrawingId: null });

      drawingViewerStore.updateSelectedDrawing('test');

      drawingViewerStore.state$.subscribe((state) => {
        expect(state.selectedDrawingId).toBe('test');
        done();
      });
    });
  });
});
