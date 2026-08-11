import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';

import { AutoRenameDrawingsSelectionFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
@Component({
  selector: 'mep-auto-rename-drawings-selection',
  templateUrl: './auto-rename-drawings-selection.component.html',
  styleUrls: ['./auto-rename-drawings-selection.component.scss'],
  providers: [AutoRenameDrawingsSelectionFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AutoRenameDrawingsSelectionComponent {
  drawingImages$: Observable<DrawingImage[]>;
  selectedDrawingImageKeys$: Observable<string[]>;
  constructor(
    private drawingsApi: DrawingsApi,
    private autoRenameDrawingsSelectionFacade: AutoRenameDrawingsSelectionFacade
  ) {}

  ngOnInit() {
    this.drawingImages$ = combineLatest([
      this.drawingsApi.allActiveDrawings$.pipe(
        map((drawings) =>
          drawings
            .filter((drawing) => !!drawing.pngPath)
            .map(
              (drawing) =>
                ({
                  id: drawing.id,
                  name: drawing.name,
                  imageUrl: drawing.pngPath,
                  numberText: drawing.numberText,
                }) as DrawingImage
            )
        )
      ),
      this.autoRenameDrawingsSelectionFacade.activeDrawingImage$,
    ]).pipe(
      map(([drawingImages, activeDrawingImage]) =>
        drawingImages.map((image) => {
          return {
            ...image,
            isActive: image.id === activeDrawingImage.id,
          } as DrawingImage;
        })
      )
    );

    this.selectedDrawingImageKeys$ = this.autoRenameDrawingsSelectionFacade.selectedDrawingImages$.pipe(
      map((selectedDrawingImages) => selectedDrawingImages.map((selectedDrawingImage) => selectedDrawingImage.id))
    );
  }

  onCancelButtonClicked() {
    this.autoRenameDrawingsSelectionFacade.cancelClicked();
  }

  onContinueButtonClicked() {
    this.autoRenameDrawingsSelectionFacade.continueClicked();
  }

  onDrawingImagesSelected(selectedDrawingImageKeys: string[]) {
    this.drawingImages$.pipe(take(1)).subscribe((drawingImages) => {
      const selectedDrawingImages = drawingImages.filter(
        (drawingImage) => selectedDrawingImageKeys.indexOf(drawingImage.id) > -1
      );

      this.autoRenameDrawingsSelectionFacade.drawingImagesSelected(selectedDrawingImages);
    });
  }
}
