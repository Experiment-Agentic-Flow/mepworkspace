import { Component } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';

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
  selectedDrawingImages$: Observable<DrawingImage[]>;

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
    this.selectedDrawingImages$ = this.autoRenameDrawingsSelectionFacade.selectedDrawingImages$;
  }

  onCancelButtonClicked() {
    this.autoRenameDrawingsSelectionFacade.cancelClicked();
  }

  onDrawingImagesSelected(selectedDrawingImages: DrawingImage[]) {
    this.autoRenameDrawingsSelectionFacade.drawingImagesSelected(selectedDrawingImages);
  }
}
