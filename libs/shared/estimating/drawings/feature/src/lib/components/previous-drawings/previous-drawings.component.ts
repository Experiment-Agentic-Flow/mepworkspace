import { Component, computed, input } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { DrawingGridColumnDefinition } from '../drawing-grid/configuration/drawing-grid-column-definition';

@Component({
  selector: 'mep-previous-drawings',
  templateUrl: './previous-drawings.component.html',
  styleUrls: ['./previous-drawings.component.scss'],
  standalone: false,
})
export class PreviousDrawingsComponent {
  readonly activeVersionId = input.required<string>();

  readonly previousDrawings = computed(() => {
    return this.drawingsFacade
      .currentActiveAndInactiveDrawings()
      .filter((d) => d.activeVersionId === this.activeVersionId())
      .sort((a, b) => b.versionNumber - a.versionNumber);
  });

  private isExportInProgress$ = new BehaviorSubject(false);

  isBusy$ = combineLatest([this.drawingsFacade.busy$, this.isExportInProgress$]).pipe(
    map(([drawingsBusy, isExportInProgress]) => drawingsBusy || isExportInProgress)
  );

  constructor(
    private logger: Logger,
    private drawingsFacade: DrawingsFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi
  ) {}

  setDrawingNumberText(drawing: Drawing, newDrawingNumberText: string) {
    this.drawingsFacade.editDrawingNameAndNumber(
      drawing.id,
      drawing.name,
      drawing.name,
      newDrawingNumberText,
      drawing.numberText
    );
  }

  setDrawingName(drawing: Drawing, newDrawingName: string) {
    this.drawingsFacade.editDrawingNameAndNumber(
      drawing.id,
      newDrawingName,
      drawing.name,
      drawing.numberText,
      drawing.numberText
    );
  }

  setDrawingVersionText(drawing: Drawing, newVersionText: string) {
    this.drawingsFacade.editDrawingVersionText(drawing.id, newVersionText, drawing.versionText);
  }

  downloadPreviousVersion(drawing: Drawing): void {
    this.isExportInProgress$.next(true);
    this.sharedGraphicalTakeoffApi
      .exportDrawings([drawing.id], undefined)
      .catch((err) => {
        this.logger.error(err);
        this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
      })
      .then(() => {
        this.isExportInProgress$.next(false);
      });
  }
}
