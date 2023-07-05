import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';
import { StateService } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AutoRenameFeatureStateService extends StateService {
  drawingImages$: Observable<DrawingImage[]>;

  constructor(private drawingsFacade: DrawingsFacade) {
    super();
    this.drawingImages$ = this.drawingsFacade.allDrawings$.pipe(
      map((drawings) =>
        drawings
          .filter((drawing) => drawing.isDigitalDrawing)
          .map((drawing) => ({ id: drawing.id, name: drawing.name, imageUrl: drawing.pngPath } as DrawingImage))
      )
    );
  }
}
