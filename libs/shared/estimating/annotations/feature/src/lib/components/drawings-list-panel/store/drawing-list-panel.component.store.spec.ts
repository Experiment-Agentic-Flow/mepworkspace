import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { DrawingListPanelStore } from './drawing-list-panel.component.store';

describe('DrawingViewerStore', () => {
  let annotationsServiceStub: AnnotationsService = <any>{
    loadAnnotationsForDrawing() {},
  };

  let stateServiceStub: StateService = <any>{
    getDrawingsForEstimate(): Observable<any> {
      return of([<Drawing>{ id: 'test-drawing' }]);
    },
    allDrawings$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DrawingListPanelStore,
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const service: DrawingListPanelStore = TestBed.inject(DrawingListPanelStore);
    expect(service).toBeTruthy();
  });

  describe('reducers', () => {
    it('should update selected drawing to the store', (done) => {
      const drawingViewerStore: DrawingListPanelStore = TestBed.inject(DrawingListPanelStore);
      drawingViewerStore.setState(<any>{ selectedDrawingId: null });

      drawingViewerStore.updateSelectedDrawing('test');

      drawingViewerStore.state$.subscribe((state) => {
        expect(state.selectedDrawingId).toBe('test');
        done();
      });
    });
  });
});
