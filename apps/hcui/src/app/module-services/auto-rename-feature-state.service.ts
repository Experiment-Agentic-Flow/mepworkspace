import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';
import { StateService } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

@Injectable({
  providedIn: 'root',
})
export class AutoRenameFeatureStateService extends StateService {
  drawingImages$: Observable<DrawingImage[]>;
  estimateId$: Observable<string>;
  constructor(
    private drawingsService: DrawingsService,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    super();
    this.estimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.drawingImages$ = this.drawingsFacade.allDrawings$.pipe(
      map((drawings) =>
        drawings
          .filter((drawing) => drawing.isDigitalDrawing)
          .map((drawing) => ({ id: drawing.id, name: drawing.name, imageUrl: drawing.pngPath } as DrawingImage))
      )
    );
  }

  checkDrawingNameExistence(estimateId: string, drawingName: string): Observable<boolean> {
    return this.drawingsService.drawingNameExists(estimateId, drawingName);
  }
}
