import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';

@Component({
  selector: 'mep-download-previous-version-cell-template',
  templateUrl: './download-previous-version-cell-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DownloadPreviousVersionCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private readonly stateService: StateService,
  ) {
    super();
  }

  downloadPreviousVersion(cellData): void {
    console.log('Download previous version clicked', cellData);
    let selectedDrawingIds: string[] = [];
    selectedDrawingIds.push(cellData.id);

    this.isExportInProgress$.next(true);
    this.stateService
      .exportDrawings(selectedDrawingIds, cellData.name)
      .catch((err) => {
        console.error(err);
        this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
      })
      .then(() => {
        this.isExportInProgress$.next(false);
      });
  }

  private isExportInProgress$ = new BehaviorSubject(false);
  isBusy$ = combineLatest([this.drawingsFacade.busy$, this.isExportInProgress$]).pipe(
    map(([drawingsBusy, isExportInProgress]) => drawingsBusy || isExportInProgress)
  );
}
