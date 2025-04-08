import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
import { delay } from 'rxjs/operators';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import {
  AutoRenameResult,
  DrawingImage,
  DrawingRename,
  ExtractedImageText,
  ImageTextExtractionResponse,
  ImageTextExtractionStatus,
  SnapshotMode,
} from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameEffects } from './auto-rename.effects';
import { AutoRenameDrawingImageService } from '../services/auto-rename-drawing-image.service';
import { AutoRenameService } from '../services/auto-rename.service';
import { NameFormatterService } from '../services/name-formatter.service';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { BatchService } from '../services/batch.service';

describe('AutoRenameEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    jest.clearAllMocks();

    actions$ = new ReplaySubject(1);
    const autoRenameDrawingImageServiceStub = MockService(AutoRenameDrawingImageService);
    const autoRenameServiceStub = MockService(AutoRenameService);
    const nameFormatterServiceStub = MockService(NameFormatterService);
    const drawingsFacadeStub = MockService(DrawingsFacade, {
      allActiveDrawings$: of([
        { pngPath: 'img-1', id: 'id-1', name: 'name-1' },
        { pngPath: 'img-2', id: 'id-2', name: 'name-2' },
      ] as Drawing[]),
      allActiveAndInactiveDrawings$: of([
        { pngPath: 'img-1', id: 'id-1', name: 'Old_name-1' }
      ] as Drawing[]),
    });

    TestBed.configureTestingModule({
      providers: [
        AutoRenameEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        {
          provide: AutoRenameDrawingImageService,
          useFactory: () => autoRenameDrawingImageServiceStub,
        },
        {
          provide: AutoRenameService,
          useFactory: () => autoRenameServiceStub,
        },
        {
          provide: DrawingsFacade,
          useFactory: () => drawingsFacadeStub,
        },
        {
          provide: NameFormatterService,
          useFactory: () => nameFormatterServiceStub,
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AutoRenameEffects);
    expect(subject).toBeTruthy();
  });

  describe('drawingNameSnapshotCrop$', () => {
    it('should dispatch only success event when snapshot is cropped from drawing', fakeAsync(() => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getActiveDrawingImage, {
        id: 'id-1',
        name: 'name-1',
        imageUrl: 'image-url-1',
      });
      store.overrideSelector(AutoRenameSelectors.getActiveSnapshotMode, SnapshotMode.DrawingName);
      store.overrideSelector(AutoRenameSelectors.getSheetNumberSnapshotImageUrl, 'sheet-number-shapshot-image-url');
      const coordinates = {} as PatternSearchArea;
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      jest
        .spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs')
        .mockImplementation((_coordinates, url) => {
          if (url === 'image-url-1') {
            return Promise.resolve(['croppedSnapshotUrl']);
          }
        });
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.drawingNameSnapshotCrop$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.snapshotTaken({ coordinates }));
      tick();

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(
        AutoRenameActions.drawingNameSnapshotCropSuccess({ imageUrl: 'croppedSnapshotUrl', coordinates })
      );
    }));

    it('should dispatch success event and sheet number selected event if sheet number not already selected when snapshot is cropped from drawing', fakeAsync(() => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getActiveDrawingImage, {
        id: 'id-1',
        name: 'name-1',
        imageUrl: 'image-url-1',
      });
      store.overrideSelector(AutoRenameSelectors.getActiveSnapshotMode, SnapshotMode.DrawingName);
      store.overrideSelector(AutoRenameSelectors.getSheetNumberSnapshotImageUrl, '');
      const coordinates = {} as PatternSearchArea;
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      jest
        .spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs')
        .mockImplementation((_coordinates, url) => {
          if (url === 'image-url-1') {
            return Promise.resolve(['croppedSnapshotUrl']);
          }
        });
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.drawingNameSnapshotCrop$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.snapshotTaken({ coordinates }));
      tick();

      expect(emits.length).toEqual(2);
      expect(emits[0]).toEqual(
        AutoRenameActions.drawingNameSnapshotCropSuccess({ imageUrl: 'croppedSnapshotUrl', coordinates })
      );
      expect(emits[1]).toEqual(AutoRenameActions.sheetNumberSnapshotAreaSelected());
    }));

    it('should dispatch failure event when drawing name snapshot is unable to crop from drawing', fakeAsync(() => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getActiveDrawingImage, {
        id: 'id-1',
        name: 'name-1',
        imageUrl: 'image-url-1',
      });
      store.overrideSelector(AutoRenameSelectors.getActiveSnapshotMode, SnapshotMode.DrawingName);
      store.overrideSelector(AutoRenameSelectors.getSheetNumberSnapshotImageUrl, '');
      const coordinates = {} as PatternSearchArea;
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      jest.spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs').mockImplementation((coords, url) => {
        if (JSON.stringify(coords) === JSON.stringify([coordinates]) && url === 'image-url-1') {
          return Promise.reject('error');
        }
      });
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.drawingNameSnapshotCrop$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.snapshotTaken({ coordinates }));
      tick();

      expect(emits[0]).toEqual(AutoRenameActions.drawingNameSnapshotCropFailure());
    }));
  });

  describe('drawingsSelectionContinueClicked$', () => {
    it('should dispatch image text extraction started action', () => {
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.drawingsSelectionContinueClicked$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.drawingsSelectionContinueClicked());

      expect(emits[0]).toEqual(AutoRenameActions.imageTextExtractionStarted());
    });
  });

  describe('batchImageTextExtraction$', () => {
    it('should dispatch image text extraction action for each batch', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getSelectedDrawingImages, [{}] as DrawingImage[]);
      const batchService = TestBed.inject(BatchService);
      jest.spyOn(batchService, 'splitAndDispatchRequests');
      jest.spyOn(store, 'dispatch');

      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.batchImageTextExtraction$.subscribe((action) => emits.push(action));
      actions$.next(AutoRenameActions.drawingsSelectionContinueClicked());

      expect(store.dispatch).toHaveBeenCalledTimes(1);
    });
  });

  describe('imageTextExtraction$', () => {
    it('should dispatch image text extraction verify status action when image text extraction got success', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getDrawingNameSnapshotCoordinates, {} as PatternSearchArea);
      store.overrideSelector(AutoRenameSelectors.getSheetNumberSnapshotCoordinates, {} as PatternSearchArea);
      const autoRenameService = TestBed.inject(AutoRenameService);
      jest.spyOn(autoRenameService, 'imageTextExtraction').mockReturnValue(of({} as ImageTextExtractionResponse));
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.imageTextExtraction$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.imageTextExtraction({ drawings: [{} as DrawingImage], totalBatches: 2 }));

      expect(emits[0]).toEqual(
        AutoRenameActions.verifyImageTextExtractionStatus({ response: {} as ImageTextExtractionResponse })
      );
    });

    [AutoRenameActions.drawingsSelectionCancelClicked, AutoRenameActions.autoRenameContainerDestroyed].forEach(
      (action) => {
        it('should dispatch image text extraction cancelled action when cancel clicked or navigate away', fakeAsync(() => {
          const store = TestBed.inject(MockStore);
          store.overrideSelector(AutoRenameSelectors.getDrawingNameSnapshotCoordinates, {} as PatternSearchArea);
          store.overrideSelector(AutoRenameSelectors.getSheetNumberSnapshotCoordinates, {} as PatternSearchArea);

          const autoRenameService = TestBed.inject(AutoRenameService);
          jest
            .spyOn(autoRenameService, 'imageTextExtraction')
            .mockReturnValue(of({} as ImageTextExtractionResponse).pipe(delay(500)));
          const effect = TestBed.inject(AutoRenameEffects);
          const emits = [];
          effect.imageTextExtraction$.subscribe((action) => emits.push(action));

          actions$.next(AutoRenameActions.imageTextExtraction({ drawings: [{} as DrawingImage], totalBatches: 2 }));
          actions$.next(action);
          tick(500);

          expect(emits[0]).toEqual(AutoRenameActions.imageTextExtractionCancelled());
        }));
      }
    );

    it('should dispatch failure event when image text extraction got failed', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getDrawingNameSnapshotCoordinates, {} as PatternSearchArea);
      store.overrideSelector(AutoRenameSelectors.getSheetNumberSnapshotCoordinates, {} as PatternSearchArea);
      const autoRenameService = TestBed.inject(AutoRenameService);
      jest.spyOn(autoRenameService, 'imageTextExtraction').mockReturnValue(throwError('error'));
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.imageTextExtraction$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.imageTextExtraction({ drawings: [{} as DrawingImage], totalBatches: 2 }));

      expect(emits[0]).toEqual(AutoRenameActions.imageTextExtractionFailure());
    });
  });

  describe('renameDrawings$', () => {
    it('should dispatch success action when rename drawings got success', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getSelectedRenameDrawings, [{} as DrawingRename]);
      const autoRenameService = TestBed.inject(AutoRenameService);
      jest.spyOn(autoRenameService, 'renameDrawings').mockReturnValue(of(true));
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.renameDrawings$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.drawingsRenameReviewContinueClicked());

      expect(emits[0]).toEqual(AutoRenameActions.renameDrawingsSuccess());
    });

    it('should dispatch failure action when rename drawings are failed', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getSelectedRenameDrawings, [{} as DrawingRename]);
      const autoRenameService = TestBed.inject(AutoRenameService);
      jest.spyOn(autoRenameService, 'renameDrawings').mockReturnValue(of(false));
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.renameDrawings$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.drawingsRenameReviewContinueClicked());

      expect(emits[0]).toEqual(AutoRenameActions.renameDrawingsFailure());
    });

    it('should dispatch failure action when rename drawings throws error', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getSelectedRenameDrawings, [{} as DrawingRename]);
      const autoRenameService = TestBed.inject(AutoRenameService);
      jest.spyOn(autoRenameService, 'renameDrawings').mockReturnValue(throwError('error'));
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.renameDrawings$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.drawingsRenameReviewContinueClicked());

      expect(emits[0]).toEqual(AutoRenameActions.renameDrawingsFailure());
    });

    [AutoRenameActions.drawingsRenameReviewCancelled, AutoRenameActions.autoRenameContainerDestroyed].forEach(
      (action) => {
        it('should dispatch rename drawings cancelled action when cancel clicked or navigate away', fakeAsync(() => {
          const store = TestBed.inject(MockStore);
          store.overrideSelector(AutoRenameSelectors.getSelectedRenameDrawings, [{} as DrawingRename]);
          const autoRenameService = TestBed.inject(AutoRenameService);
          jest.spyOn(autoRenameService, 'renameDrawings').mockReturnValue(of(true).pipe(delay(500)));
          const effect = TestBed.inject(AutoRenameEffects);
          const emits = [];
          effect.renameDrawings$.subscribe((action) => emits.push(action));

          actions$.next(AutoRenameActions.drawingsRenameReviewContinueClicked());
          actions$.next(action);
          tick(500);

          expect(emits[0]).toEqual(AutoRenameActions.renameDrawingsCancelled());
        }));
      }
    );
  });

  describe('sheetNumberSnapshotCrop$', () => {
    it('should dispatch success event when snapshot is cropped from drawing', fakeAsync(() => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getActiveDrawingImage, {
        id: 'id-1',
        name: 'name-1',
        imageUrl: 'image-url-1',
      });
      store.overrideSelector(AutoRenameSelectors.getActiveSnapshotMode, SnapshotMode.SheetNumber);
      const coordinates = {} as PatternSearchArea;
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      jest
        .spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs')
        .mockResolvedValueOnce(['croppedSnapshotUrl'])
        .mockImplementation((_coordinates, url) => {
          if (url === 'image-url-1') {
            return Promise.resolve(['croppedSnapshotUrl']);
          }
        });
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.sheetNumberSnapshotCrop$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.snapshotTaken({ coordinates }));
      tick();

      expect(emits[0]).toEqual(
        AutoRenameActions.sheetNumberSnapshotCropSuccess({ imageUrl: 'croppedSnapshotUrl', coordinates })
      );
    }));

    it('should dispatch failure event when sheet number snapshot is unable to crop from drawing', fakeAsync(() => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getActiveDrawingImage, {
        id: 'id-1',
        name: 'name-1',
        imageUrl: 'image-url-1',
      });
      store.overrideSelector(AutoRenameSelectors.getActiveSnapshotMode, SnapshotMode.SheetNumber);
      const coordinates = {} as PatternSearchArea;
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      jest.spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs').mockImplementation((coords, url) => {
        if (JSON.stringify(coords) === JSON.stringify([coordinates]) && url === 'image-url-1') {
          return Promise.reject('error');
        }
      });
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.sheetNumberSnapshotCrop$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.snapshotTaken({ coordinates }));
      tick();

      expect(emits[0]).toEqual(AutoRenameActions.sheetNumberSnapshotCropFailure());
    }));
  });

  describe('verifyImageTextExtractionStatus$', () => {
    it('should dispatch failure action when image text extraction status is failed', () => {
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.verifyImageTextExtractionStatus$.subscribe((action) => emits.push(action));

      actions$.next(
        AutoRenameActions.verifyImageTextExtractionStatus({
          response: { status: ImageTextExtractionStatus.FAILED, id: 'id-1', data: [{} as ExtractedImageText] },
        })
      );

      expect(emits[0]).toEqual(AutoRenameActions.imageTextExtractionFailure());
    });

    it('should dispatch success action when image text extraction status is success', () => {
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.verifyImageTextExtractionStatus$.subscribe((action) => emits.push(action));

      actions$.next(
        AutoRenameActions.verifyImageTextExtractionStatus({
          response: { status: ImageTextExtractionStatus.FINISHED, id: 'id-1', data: [{} as ExtractedImageText] },
        })
      );

      expect(emits[0]).toEqual(
        AutoRenameActions.imageTextExtractionSuccess({ imageTextExtractionResult: [{} as ExtractedImageText] })
      );
    });

    it('should retry to verify image extraction status again when image text extraction status is processing', fakeAsync(() => {
      const autoRenameService = TestBed.inject(AutoRenameService);
      jest.spyOn(autoRenameService, 'verifyImageTextExtractionStatus').mockImplementation((id) => {
        if (id === 'id-1') {
          return of({ status: ImageTextExtractionStatus.FINISHED, id: 'id-1', data: [{} as ExtractedImageText] });
        }
      });
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.verifyImageTextExtractionStatus$.subscribe((action) => emits.push(action));

      actions$.next(
        AutoRenameActions.verifyImageTextExtractionStatus({
          response: { status: ImageTextExtractionStatus.PROCESSING, id: 'id-1', data: [{} as ExtractedImageText] },
        })
      );
      tick(5000);

      expect(emits[0]).toEqual(
        AutoRenameActions.verifyImageTextExtractionStatus({
          response: { status: ImageTextExtractionStatus.FINISHED, id: 'id-1', data: [{} as ExtractedImageText] },
        })
      );
    }));

    it('should cancel request verify image text extraction status and should not verify image text extraction status again', fakeAsync(() => {
      const autoRenameService = TestBed.inject(AutoRenameService);
      jest.spyOn(autoRenameService, 'verifyImageTextExtractionStatus');
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.verifyImageTextExtractionStatus$.subscribe((action) => emits.push(action));

      actions$.next(
        AutoRenameActions.verifyImageTextExtractionStatus({
          response: { status: ImageTextExtractionStatus.PROCESSING, id: 'id-1', data: [{} as ExtractedImageText] },
        })
      );
      actions$.next(AutoRenameActions.drawingsSelectionCancelClicked());
      tick(5000);

      expect(emits[0]).toEqual(AutoRenameActions.imageTextExtractionCancelled());
      expect(autoRenameService.verifyImageTextExtractionStatus).not.toHaveBeenCalled();
    }));

    it('should cancel retry request for verify image text extraction status', fakeAsync(() => {
      const autoRenameService = TestBed.inject(AutoRenameService);
      jest.spyOn(autoRenameService, 'verifyImageTextExtractionStatus').mockImplementation((id) => {
        if (id === 'id-1') {
          return of({
            status: ImageTextExtractionStatus.PROCESSING,
            id: 'id-1',
            data: [{} as ExtractedImageText],
          }).pipe(delay(500));
        }
      });
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.verifyImageTextExtractionStatus$.subscribe((action) => emits.push(action));

      actions$.next(
        AutoRenameActions.verifyImageTextExtractionStatus({
          response: { status: ImageTextExtractionStatus.PROCESSING, id: 'id-1', data: [{} as ExtractedImageText] },
        })
      );
      tick(5000);
      actions$.next(AutoRenameActions.drawingsSelectionCancelClicked());
      tick(500);

      expect(emits[0]).toEqual(AutoRenameActions.imageTextExtractionCancelled());
    }));

    it('should dispatch failure action when retry image extraction status got failed', fakeAsync(() => {
      const autoRenameService = TestBed.inject(AutoRenameService);
      jest.spyOn(autoRenameService, 'verifyImageTextExtractionStatus').mockImplementationOnce((id) => {
        if (id === 'id-1') {
          return throwError('error');
        }
      });
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.verifyImageTextExtractionStatus$.subscribe((action) => emits.push(action));

      actions$.next(
        AutoRenameActions.verifyImageTextExtractionStatus({
          response: { status: ImageTextExtractionStatus.PROCESSING, id: 'id-1', data: [{} as ExtractedImageText] },
        })
      );
      tick(5000);

      expect(emits[0]).toEqual(AutoRenameActions.imageTextExtractionFailure());
    }));
  });

  describe('drawingsSelectionContinueFinished$', () => {
    it('should dispatch image Text Extraction Finished action', () => {
      const nameFormatterService = TestBed.inject(NameFormatterService);
      jest.spyOn(nameFormatterService, 'formatOCRDrawingsResults').mockReturnValue([{} as AutoRenameResult]);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getExtractedDrawings, [{} as ExtractedImageText]);
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.drawingsSelectionContinueFinished$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.drawingsSelectionContinueFinished());

      expect(emits[0]).toEqual(
        AutoRenameActions.imageTextExtractionFinished({
          autoRenameResult: [{} as AutoRenameResult] as AutoRenameResult[],
        })
      );

      expect(nameFormatterService.formatOCRDrawingsResults).toHaveBeenCalledWith([{}],[{ pngPath: 'img-1', id: 'id-1', name: 'Old_name-1' }])
    });
  });

  describe('progressIndicator$', () => {
    it('should dispatch an drawing selection continue finished action when batch progress is finished', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getProgressIndicator, 100);
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.progressIndicator$.subscribe((action) => emits.push(action));

      actions$.next(
        AutoRenameActions.imageTextExtractionSuccess({ imageTextExtractionResult: [{} as ExtractedImageText] })
      );

      expect(emits[0]).toEqual(AutoRenameActions.drawingsSelectionContinueFinished());
    });

    it('should not dispatch an drawing selection continue finished action when batch progress is not yet finished', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getProgressIndicator, 50);
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.progressIndicator$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.imageTextExtractionFailure());

      expect(emits.length).toEqual(0);
    });
  });
});
