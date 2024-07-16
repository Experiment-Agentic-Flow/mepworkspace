import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { DrawingsApiService } from './drawings-api.service';
import { MockService } from 'ng-mocks';
import { DrawingsService } from '../services/drawings.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { DrawingsFacade } from '../+state/drawings.facade';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { VersionDrawingsFacade } from '../+state/version-drawings.facade';

describe('DrawingsApiService', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    const drawingsService = MockService(DrawingsService);
    const drawingsFacade = MockService(DrawingsFacade);
    const versionDrawingFacade = MockService(VersionDrawingsFacade);
    const estimatesApi = MockService(EstimatesApi, {});
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        DrawingsApiService,
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: VersionDrawingsFacade, useValue: versionDrawingFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: DrawingsService, useValue: drawingsService },
      ],
    });
  });

  describe('allActiveDrawings$', () => {
    it('should provide all drawings for the current estimate', () => {
      const allDrawings = [{ id: '1' }, { id: '2' }] as Drawing[];
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allActiveDrawings$ = of(allDrawings);
      const subject = TestBed.inject(DrawingsApiService);
      let drawings: Drawing[];
      subject.allActiveDrawings$.subscribe((allDrawings) => (drawings = allDrawings));

      expect(drawings).toEqual(allDrawings);
    });
  });

  describe('selectedDrawing$', () => {
    it('should provide the selected drawing for the current estimate', () => {
      const selectedDrawing = { id: '1' } as Drawing;
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(selectedDrawing as any);
      const subject = TestBed.inject(DrawingsApiService);
      let drawing: Drawing;
      subject.selectedDrawing$.subscribe((selectedDrawing) => (drawing = selectedDrawing));

      expect(drawing).toEqual(selectedDrawing);
    });
  });

  describe('checkDrawingNameExists$', () => {
    it('should return whether the specified drawing name exists in the selected estimate', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId$ = of('estimate-id');

      const drawingService = TestBed.inject(DrawingsService);
      spyOn(drawingService, 'drawingNameExists').and.returnValue(of(true));

      const subject = TestBed.inject(DrawingsApiService);
      let drawingExists;
      subject.checkDrawingNameExists('drawing-name').subscribe((result) => (drawingExists = result));

      expect(drawingExists).toBeTruthy();
      expect(drawingService.drawingNameExists).toHaveBeenCalledWith('estimate-id', 'drawing-name');
    });
  });

  describe('createVersionDrawingHubConnection', () => {
    it('should call versionDrawingFacade function', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingFacade, 'createVersionDrawingHubConnection');

      const subject = TestBed.inject(DrawingsApiService);
      subject.createVersionDrawingHubConnection('estimate-id');

      expect(versionDrawingFacade.createVersionDrawingHubConnection).toHaveBeenCalledWith('estimate-id');
    });
  });

  describe('disconnectVersionDrawingHub', () => {
    it('should call versionDrawingFacade function', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingFacade, 'disconnectVersionDrawingHub');

      const subject = TestBed.inject(DrawingsApiService);
      subject.disconnectVersionDrawingHub('estimate-id');

      expect(versionDrawingFacade.disconnectVersionDrawingHub).toHaveBeenCalledWith('estimate-id');
    });
  });
});
