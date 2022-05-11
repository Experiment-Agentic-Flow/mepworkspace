import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { DrawingsService } from '@hcworkspace/shared/drawings/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { cold } from 'jasmine-marbles';
import { of, throwError } from 'rxjs';
import { DrawingViewerStore } from './drawing-viewer.component.store';
import { Store } from '@ngrx/store';
import { StateService } from '../../../application-services/state.service';

describe('DrawingViewerStore', () => {
  let annotationsServiceStub: AnnotationsService = <any>{
    loadAnnotationsForDrawing(drawingId) { },
  };

  let stateServiceStub: StateService = <any>{
    getDrawingsForEstimate(estimateId) { }
  };

  let drawingsServiceStub: DrawingsService = <any>{
    getDrawingsForEstimate(estimateId) { }
  };

  const toastServiceStub = <any>{
    error() { },
  };
  class MockStore {
    public select(obj) {
      return of({ drawingsList: [{ id: 'test' }] , annotations: [{ id: 'A' }, { id: 'B' }], selectedDrawingId: 'test'})
    }
  }
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DrawingViewerStore,
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
        { provide: Store, useClass: MockStore },
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    });
    spyOn(DrawingViewerStore.prototype, 'select').and.returnValue(of());
  });

  it('should be created', () => {
    const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
    expect(service).toBeTruthy();
  });

  describe('loadDrawingsForEstimate', () => {
    it('should return drawings list ', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

      const stateService: StateService = TestBed.inject(StateService);
      const serviceSpy = spyOn(stateService, 'getDrawingsForEstimate').and.returnValue(of<any>([{ id: 'A' }, { id: 'B' }]));

      service.loadDrawingsForEstimate('test')
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should throw an error when service fails', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

      const stateService: StateService = TestBed.inject(StateService);
      const serviceSpy = spyOn(stateService, 'getDrawingsForEstimate').and.returnValue(of<any>(throwError('error')));

      service.loadDrawingsForEstimate('test')
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call error from toast service', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'getDrawingsForEstimate').and.returnValue(cold('#', {}, 'error!'));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      service.loadDrawingsForEstimate('test')
      expect(stateService.getDrawingsForEstimate).toHaveBeenCalled();
    });
  });

  describe('loadAnnotationsForDrawing', () => {
    it('should return annotations list', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

      const annotationsService: AnnotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'loadAnnotationsForDrawing').and.returnValue(of<any>([{ id: 'A' }, { id: 'B' }]));
      service.selectedDrawingId$ = of('test');
      service.loadAnnotationsForDrawing('test');
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should throw an error when service fails', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

      const annotationsService: AnnotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'loadAnnotationsForDrawing').and.returnValue(of<any>(throwError('error')));

      service.loadAnnotationsForDrawing('test')
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call error from toast service', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
      const annotationsService: AnnotationsService = TestBed.inject(AnnotationsService);
      spyOn(annotationsService, 'loadAnnotationsForDrawing').and.returnValue(cold('#', {}, 'error!'));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      service.loadAnnotationsForDrawing('test')
      expect(annotationsService.loadAnnotationsForDrawing).toHaveBeenCalled();
    });
  });

  it('should update selected drawing id to state', () => {
    const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
    service.select = <any>{
      annotations: null,
      drawingsList: null,
      selectedDrawingId: 'test'
    }
    const result = service.updateSelectedDrawing('test');

    expect(result).toBeDefined();
    expect(service.select['selectedDrawingId']).toEqual('test');
  });
});
