import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { DrawingsService } from '@hcworkspace/shared/drawings/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ComponentStore } from '@ngrx/component-store';
import { cold } from 'jasmine-marbles';
import { Observable, of, throwError } from 'rxjs';
import { DrawingViewerStore } from './drawing-viewer.component.store';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';

describe('DrawingViewerStore', () => {
  let annotationsServiceStub: AnnotationsService = <any>{
    loadAnnotationsForDrawing(drawingId) { },
  };

  let drawingsServiceStub: DrawingsService = <any>{
    getDrawingsForEstimate(estimateId) { }
  };

  const toastServiceStub = <any>{
    error() { },
  };
  class MockStore {
    public select(obj) {
      return of({ drawingsList: [{ id: 'test' }] })
    }
  }
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DrawingViewerStore,
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
        { provide: Store, useClass: MockStore },
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    }),

  );

  it('should be created', () => {
    const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);
    expect(service).toBeTruthy();
  });

  describe('loadDrawingsForEstimate', () => {
    it('should return drawings list ', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      const serviceSpy = spyOn(drawingsService, 'getDrawingsForEstimate').and.returnValue(of<any>([{ id: 'A' }, { id: 'B' }]));

      service.loadDrawingsForEstimate('test')
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should throw an error when service fails', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      const serviceSpy = spyOn(drawingsService, 'getDrawingsForEstimate').and.returnValue(of<any>(throwError('error')));

      service.loadDrawingsForEstimate('test')
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call error from toast service', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      spyOn(drawingsService, 'getDrawingsForEstimate').and.returnValue(cold('#', {}, 'error!'));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      service.loadDrawingsForEstimate('test')
      expect(drawingsService.getDrawingsForEstimate).toHaveBeenCalled();
    });
  });

  describe('loadAnnotationsForDrawing', () => {
    it('should return annotations list', () => {
      const service: DrawingViewerStore = TestBed.inject(DrawingViewerStore);

      const annotationsService: AnnotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'loadAnnotationsForDrawing').and.returnValue(of<any>([{ id: 'A' }, { id: 'B' }]));

      service.loadAnnotationsForDrawing('test')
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

});
