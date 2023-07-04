import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { MockService } from 'ng-mocks';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameEffects } from './auto-rename.effects';
import { AutoRenameDrawingImageService } from '../services/auto-rename-drawing-image.service';

describe('AutoRenameEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const autoRenameDrawingImageServiceStub = MockService(AutoRenameDrawingImageService);
    TestBed.configureTestingModule({
      providers: [
        AutoRenameEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        {
          provide: AutoRenameDrawingImageService,
          useFactory: () => autoRenameDrawingImageServiceStub,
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
    it('should dispatch success event when snapshot is cropped from drawing', fakeAsync(() => {
      const storeMock = TestBed.inject(MockStore);
      const coordinates = {} as PatternSearchArea;
      storeMock.overrideSelector(AutoRenameSelectors.getActiveDrawingImage, {
        id: 'id-1',
        name: 'name-1',
        imageUrl: 'image-url-1',
      });
      storeMock.overrideSelector(AutoRenameSelectors.getActiveSnapshotMode, SnapshotMode.DrawingName);
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs')
        .withArgs([coordinates], 'image-url-1')
        .and.resolveTo(['croppedSnapshotUrl']);
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.drawingNameSnapshotCrop$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.snapshotTaken({ coordinates }));
      tick();

      expect(emits[0]).toEqual(
        AutoRenameActions.drawingNameSnapshotCropSuccess({ imageUrl: 'croppedSnapshotUrl', coordinates })
      );
    }));

    it('should dispatch failure event when snapshot is unable to crop from drawing', fakeAsync(() => {
      const storeMock = TestBed.inject(MockStore);
      const coordinates = {} as PatternSearchArea;
      storeMock.overrideSelector(AutoRenameSelectors.getActiveDrawingImage, {
        id: 'id-1',
        name: 'name-1',
        imageUrl: 'image-url-1',
      });
      storeMock.overrideSelector(AutoRenameSelectors.getActiveSnapshotMode, SnapshotMode.DrawingName);
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs')
        .withArgs([coordinates], 'image-url-1')
        .and.rejectWith('error');
      const effect = TestBed.inject(AutoRenameEffects);
      const emits = [];
      effect.drawingNameSnapshotCrop$.subscribe((action) => emits.push(action));

      actions$.next(AutoRenameActions.snapshotTaken({ coordinates }));
      tick();

      expect(emits[0]).toEqual(AutoRenameActions.drawingNameSnapshotCropFailure());
    }));
  });
});
