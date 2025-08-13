import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, DrawingOverlay, StatusType, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Actions } from '@ngrx/effects';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { DrawingsFacade } from '../+state/drawings.facade';
import { DrawingsService } from '../services/drawings.service';
import { TrimbleConversionPageReviewer } from '../services/trimble-conversion.page-reviewer';
import { DrawingsApiService } from './drawings-api.service';

describe('DrawingsApiService', () => {
  let drawingsService: DrawingsService;
  let drawingsFacade: DrawingsFacade;
  let estimatesApi: EstimatesApi;
  let trimbleConversionPageReviewer: TrimbleConversionPageReviewer;
  let actions$: Subject<any>;
  let annotationsApi: AnnotationsApi;

  beforeEach(() => {
    drawingsService = MockService(DrawingsService);

    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawing: signal(undefined),
      scaleChange: jest.fn(() => of({})),
      isScaleChangeInProgress$: of(false),
    });
    spyOnAllFunctions(drawingsFacade);

    estimatesApi = MockService(EstimatesApi, {});

    trimbleConversionPageReviewer = MockService(TrimbleConversionPageReviewer);
    spyOnAllFunctions(trimbleConversionPageReviewer);

    annotationsApi = MockService(AnnotationsApi, {
      updateAnnotationsScale: () => of(true),
    });
    spyOnAllFunctions(annotationsApi);

    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        DrawingsApiService,
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: DrawingsService, useValue: drawingsService },
        { provide: TrimbleConversionPageReviewer, useValue: trimbleConversionPageReviewer },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: Actions, useValue: actions$ },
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

  describe('allActiveAndInactiveDrawings$', () => {
    it('should provide all active and inactive drawings for the current estimate', () => {
      const allDrawings = [{ id: '1' }, { id: '2' }] as Drawing[];
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allActiveAndInactiveDrawings$ = of(allDrawings);
      const subject = TestBed.inject(DrawingsApiService);
      let drawings: Drawing[];

      subject.allActiveAndInactiveDrawings$.subscribe((allDrawings) => (drawings = allDrawings));

      expect(drawings).toEqual(allDrawings);
    });
  });

  describe('renameContext$', () => {
    it('should be provided from facade', () => {
      const subject = TestBed.inject(DrawingsApiService);
      expect(subject.renameContext$).toBe(drawingsFacade.renameContext$);
    });
  });

  describe('isLoadDrawingsWithAnnotationsSuccess$', () => {
    it('should provide if loading the drawings with annotations was successfull ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(true);
      const subject = TestBed.inject(DrawingsApiService);
      let emits = [];

      subject.isLoadDrawingsWithAnnotationsSuccess$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(true);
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

  describe('setRenameDrawingContext', () => {
    it('should set rename context via facade', () => {
      const subject = TestBed.inject(DrawingsApiService);
      subject.setRenameDrawingContext('chooseManualOrAuto');
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('chooseManualOrAuto');
    });
  });

  describe('getDrawingOverlays', () => {
    it('should get drawing overlays via facade', () => {
      const subject = TestBed.inject(DrawingsApiService);
      subject.getDrawingOverlays('estimate-id');
      expect(drawingsFacade.getDrawingOverlays).toHaveBeenCalledWith('estimate-id');
    });
  });

  describe('deleteDrawingOverlay', () => {
    it('should set rename context via facade', () => {
      const subject = TestBed.inject(DrawingsApiService);
      subject.deleteDrawingOverlay('overlay-id');
      expect(drawingsFacade.deleteDrawingOverlay).toHaveBeenCalledWith('overlay-id');
    });
  });

  describe('setRenameDrawingContext', () => {
    it('should set rename context via facade', () => {
      const subject = TestBed.inject(DrawingsApiService);

      const overlay = { id: 'overlay-id' } as DrawingOverlay;
      subject.updateDrawingOverlay(overlay);

      expect(drawingsFacade.updateDrawingOverlay).toHaveBeenCalledWith(overlay);
    });
  });

  describe('checkDrawingNameAndNumberExists$', () => {
    it('should return whether the specified drawing name exists in the selected estimate', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId$ = of('estimate-id');

      const drawingService = TestBed.inject(DrawingsService);
      jest.spyOn(drawingService, 'drawingNameAndNumberExists').mockReturnValue(of(true));

      const subject = TestBed.inject(DrawingsApiService);
      let drawingExists;
      subject
        .checkDrawingNameAndNumberExists('exclude-Id', 'drawing-name', 'drawing-number-text')
        .subscribe((result) => (drawingExists = result));

      expect(drawingExists).toBeTruthy();
      expect(drawingService.drawingNameAndNumberExists).toHaveBeenCalledWith(
        'estimate-id',
        'exclude-Id',
        'drawing-name',
        'drawing-number-text'
      );
    });
  });

  describe('activeDrawingScale$', () => {
    it('should provide the active drawing scales', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.activeDrawingScale$ = of(<any>{ id: '1234' });
      const subject = TestBed.inject(DrawingsApiService);
      let emits = [];

      subject.activeDrawingScale$.subscribe((activeScale) => emits.push(activeScale));

      expect(emits[0]).toEqual({ id: '1234' });
    });
  });

  describe('getDrawingsWithAnnotations()', () => {
    it('should call getDrawingsWithAnnotations on the drawings facade', () => {
      const subject = TestBed.inject(DrawingsApiService);

      subject.getDrawingsWithAnnotations('1234');

      expect(drawingsFacade.getDrawingsWithAnnotations).toHaveBeenCalledWith('1234');
    });
  });

  describe('loadAll()', () => {
    it('should call loadAll on the drawings facade', () => {
      const subject = TestBed.inject(DrawingsApiService);

      subject.loadAll('1234');

      expect(drawingsFacade.loadAll).toHaveBeenCalledWith('1234');
    });
  });

  describe('setScaleOnDrawing()', () => {
    it('should call editDrawingScale on the drawings facade and updateAnnotationsScale from annotationsApi if scale and the active drawing are truthy', () => {
      const subject = TestBed.inject(DrawingsApiService);
      const scale = (<any>{ id: 'scale1234', scaleType: ScaleType.Custom }) as Scale;
      const drawing = (<any>{
        id: 'drawing5678',
        scaleId: '91011',
        scale: { scaleType: ScaleType.Custom },
      }) as Drawing;

      subject.setScaleOnDrawing(scale, drawing, 2);

      expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(drawing.id, scale, drawing.scaleId);
      expect(annotationsApi.updateAnnotationsScale).toHaveBeenCalledWith(drawing.id, 2);
    });

    it('should not call updateAnnotationsScale from annotationsApi if scaleType is "NoScale" ', () => {
      const subject = TestBed.inject(DrawingsApiService);
      const scale = (<any>{ id: 'scale1234', scaleType: ScaleType.NoScale }) as Scale;
      const drawing = (<any>{ id: 'drawing5678', scaleId: '91011', scale: { scaleType: ScaleType.Custom } }) as Drawing;

      subject.setScaleOnDrawing(scale, drawing, 2);

      expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(drawing.id, scale, drawing.scaleId);
      expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
    });

    [{ scaleMultiplier: 1 }, { scaleMultiplier: Infinity }].forEach((testData) => {
      it('should not call updateAnnotationsScale from annotationsApi if scaleMultiplier is 1 or infinty ', () => {
        const subject = TestBed.inject(DrawingsApiService);
        const scale = (<any>{ id: 'scale1234', scaleType: ScaleType.Custom }) as Scale;
        const drawing = (<any>{
          id: 'drawing5678',
          scaleId: '91011',
          scale: { scaleType: ScaleType.Custom },
        }) as Drawing;

        subject.setScaleOnDrawing(scale, drawing, testData.scaleMultiplier);

        expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(drawing.id, scale, drawing.scaleId);
        expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
      });
    });

    it('should not call editDrawingScale on the drawings facade if scale is null and the active drawing is truthy', () => {
      const subject = TestBed.inject(DrawingsApiService);

      subject.setScaleOnDrawing(null, <any>{ id: 'drawing5678', scaleId: '91011' }, 2);

      expect(drawingsFacade.editDrawingScale).not.toHaveBeenCalled();
    });

    it('should not call editDrawingScale on the drawings facade if scale is truhy and the active drawing is null', () => {
      const subject = TestBed.inject(DrawingsApiService);

      subject.setScaleOnDrawing(<any>{ id: 'scale1234' }, null, 2);

      expect(drawingsFacade.editDrawingScale).not.toHaveBeenCalled();
    });
  });

  describe('selectDrawing()', () => {
    it('should call selectDrawing on the drawings facade', () => {
      const subject = TestBed.inject(DrawingsApiService);

      subject.selectDrawing('1234');

      expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('1234');
    });
  });

  describe('rotateSelectedDrawing', () => {
    it('should edit selected drawing rotation', () => {
      (drawingsFacade.selectedDrawing as any as jest.Mock).mockReturnValue({
        id: 'test-drawing-id',
        rotation: 270,
      } as Drawing);

      const subject = TestBed.inject(DrawingsApiService);
      subject.rotateSelectedDrawing(90);

      expect(drawingsFacade.editDrawingRotation).toHaveBeenCalledWith('test-drawing-id', 0, 270);
    });
  });

  describe('saveCalibratedDrawingScale()', () => {
    it('should call saveCalibratedDrawingScale on the drawings facade', () => {
      const subject = TestBed.inject(DrawingsApiService);

      subject.saveCalibratedDrawingScale(<any>{ id: '1234' });

      expect(drawingsFacade.saveCalibratedDrawingScale).toHaveBeenCalledWith(<any>{ id: '1234' });
    });
  });

  describe('saveDrawingOverlay()', () => {
    it('should call saveDrawingOverlay on the drawings facade', () => {
      const subject = TestBed.inject(DrawingsApiService);

      subject.saveDrawingOverlay({ name: 'Test ' } as DrawingOverlay, true);

      expect(drawingsFacade.saveDrawingOverlay).toHaveBeenCalledWith({ name: 'Test ' } as DrawingOverlay, true);
    });
  });

  describe('replaceDrawingOverlay()', () => {
    it('should call replaceDrawingOverlay on the drawings facade', () => {
      const subject = TestBed.inject(DrawingsApiService);
      const mockOverlay = { name: 'Test ' } as DrawingOverlay;

      subject.replaceDrawingOverlay(mockOverlay);

      expect(drawingsFacade.replaceDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
    });
  });

  describe('drawingsRealigned$', () => {
    it('should return whether the drawings overlay have been realigned', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingsRealigned$ = of(true);
      const subject = TestBed.inject(DrawingsApiService);
      let resultDrawingsRealigned = false;
      subject.drawingsRealigned$.subscribe((drawingsRealigned) => (resultDrawingsRealigned = drawingsRealigned));

      expect(resultDrawingsRealigned).toEqual(true);
    });
  });

  describe('realignDrawingOverlay', () => {
    it('should call drawingsFacade with drawing overlay', () => {
      const drawingOverlay = { id: '1' } as DrawingOverlay;
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(DrawingsApiService);
      subject.realignDrawingOverlay(drawingOverlay);

      expect(drawingsFacade.realignDrawingOverlay).toHaveBeenCalledWith(drawingOverlay);
    });
  });

  describe('updateDrawingOverlay', () => {
    it('should call drawingsFacade with drawing overlay', () => {
      const drawingOverlay = { id: '1' } as DrawingOverlay;
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(DrawingsApiService);
      subject.updateDrawingOverlay(drawingOverlay);

      expect(drawingsFacade.updateDrawingOverlay).toHaveBeenCalledWith(drawingOverlay);
    });
  });

  describe('editDrawingStatus', () => {
    it('should call the drawingsFacade with editDrawingStatus', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(DrawingsApiService);
      subject.editDrawingStatus('drawing-id', StatusType.Complete, 1);

      expect(drawingsFacade.editDrawingStatus).toHaveBeenCalledWith('drawing-id', StatusType.Complete, 1);
    });
  });

  describe('updateDrawingMatrix', () => {
    it('should call drawingsFacade editDrawingMatrix with drawing id and transformMatrix', () => {
      const drawingId = 'test-drawing-id';
      const transformMatrix = <TransformMatrix>{ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(DrawingsApiService);
      subject.updateDrawingMatrix(drawingId, transformMatrix);

      expect(drawingsFacade.editDrawingMatrix).toHaveBeenCalledWith(drawingId, transformMatrix);
    });
  });

  describe('selectNextDrawing', () => {
    it('should call drawingsFacade nextDrawing', () => {
      const subject = TestBed.inject(DrawingsApiService);
      subject.selectNextDrawing();

      expect(drawingsFacade.nextDrawing).toHaveBeenCalled();
    });
  });

  describe('refreshDrawings', () => {
    it('should call drawingsFacade refreshDrawings', () => {
      const subject = TestBed.inject(DrawingsApiService);
      subject.refreshDrawings('123456');

      expect(drawingsFacade.refreshDrawings).toHaveBeenCalledWith('123456');
    });
  });

  describe('selectPreviousDrawing', () => {
    it('should call drawingsFacade previousDrawing', () => {
      const subject = TestBed.inject(DrawingsApiService);
      subject.selectPreviousDrawing();

      expect(drawingsFacade.previousDrawing).toHaveBeenCalled();
    });
  });

  describe('selectNextSelectedDrawing', () => {
    it('should call drawingsFacade selectNextSelectedDrawing', () => {
      const subject = TestBed.inject(DrawingsApiService);
      subject.selectNextSelectedDrawing();

      expect(drawingsFacade.selectNextSelectedDrawing).toHaveBeenCalled();
    });
  });

  describe('selectPreviouslySelectedDrawing', () => {
    it('should call drawingsFacade selectPreviouslySelectedDrawing', () => {
      const subject = TestBed.inject(DrawingsApiService);
      subject.selectPreviouslySelectedDrawing();

      expect(drawingsFacade.selectPreviouslySelectedDrawing).toHaveBeenCalled();
    });
  });
  describe('scaleChange', () => {
    it('should call the facade and emit the request when provided with valid data', () => {
      const subject = TestBed.inject(DrawingsApiService);
      const newScale = { id: 'new-scale-id', scaleType: ScaleType.Imperial } as Scale;
      const drawing = { id: 'testDrawingId', estimateId: 'testEstimateId' } as Drawing;
      const scaleMultiplier = 2;

      subject.scaleChange(newScale, drawing, scaleMultiplier);

      expect(drawingsFacade.scaleChange).toHaveBeenCalledWith(newScale, drawing, scaleMultiplier);
    });
  });
  describe('isChangeScaleInProgress$', () => {
    it('should expose isChangeScaleInProgress$ from the drawings facade ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      (drawingsFacade as any).isScaleChangeInProgress$ = of(true);
      const subject = TestBed.inject(DrawingsApiService);
      let emits = [];

      subject.isChangeScaleInProgress$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(true);
    });
  });

  describe('showSpinnerDuringScaleChange', () => {
    it('should expose showSpinnerDuringScaleChange from the drawings facade', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      (drawingsFacade as any).showSpinnerDuringScaleChange = true;
      const subject = TestBed.inject(DrawingsApiService);
      expect(subject.showSpinnerDuringScaleChange).toBe(true);
    });
  });
});
