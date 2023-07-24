import { Component } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';

import { AutoRenameDrawingsSelectionFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-auto-rename-drawings-selection',
  templateUrl: './auto-rename-drawings-selection.component.html',
  styleUrls: ['./auto-rename-drawings-selection.component.scss'],
  providers: [AutoRenameDrawingsSelectionFacade],
})
export class AutoRenameDrawingsSelectionComponent {
  drawingImages$: Observable<DrawingImage[]>;
  isImageTextExtractionInProgress$: Observable<boolean>;
  selectedDrawingImageKeys$: Observable<string[]>;

  constructor(
    private stateService: StateService,
    private autoRenameDrawingsSelectionFacade: AutoRenameDrawingsSelectionFacade
  ) {}

  ngOnInit() {
    this.drawingImages$ = combineLatest([
      this.stateService.drawingImages$,
      this.autoRenameDrawingsSelectionFacade.activeDrawingImage$,
    ]).pipe(
      map(([drawingImages, activeDrawingImage]) => {
        return drawingImages.map(
          (image) =>
            ({
              ...image,
              isActive: image.id === activeDrawingImage.id,
            } as DrawingImage)
        );
      })
    );

    this.isImageTextExtractionInProgress$ = this.autoRenameDrawingsSelectionFacade.isImageTextExtractionInProgress$
    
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
    this.stateService.drawingImages$.pipe(take(1)).subscribe((drawingImages) => {
      const selectedDrawingImages = drawingImages.filter(
        (drawingImage) => selectedDrawingImageKeys.indexOf(drawingImage.id) > -1
      );

      this.autoRenameDrawingsSelectionFacade.drawingImagesSelected(selectedDrawingImages);
    });
  }
}
