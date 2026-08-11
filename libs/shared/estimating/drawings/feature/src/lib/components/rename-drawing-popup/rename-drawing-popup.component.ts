import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { RenameMenuOptions } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'mep-rename-drawing-popup',
  templateUrl: './rename-drawing-popup.component.html',
  styleUrls: ['./rename-drawing-popup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RenameDrawingPopupComponent {
  /**
   * Specifies the container in which to render the popup.
   * @example "#myToolbarButton"
   */
  @Input() containerElement: string | Element;

  readonly renameContext$ = this.drawingsFacade.renameContext$;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private autoRenameApi: AutoRenameApi
  ) {
    this.drawingsFacade.setRenameDrawingContext('none');

    this.autoRenameApi.autoRenameCancelled$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.drawingsFacade.setRenameDrawingContext('none');
    });
    this.autoRenameApi.autoRenameCompleted$.pipe(takeUntilDestroyed()).subscribe(async () => {
      this.drawingsFacade.setRenameDrawingContext('none');
      await this.reloadDrawings();
    });
  }

  async onSelectRenameMenuOption(option: RenameMenuOptions) {
    if (option == RenameMenuOptions.ManualRename) {
      this.drawingsFacade.setRenameDrawingContext('manual');
    } else if (option == RenameMenuOptions.AutoRename) {
      this.drawingsFacade.setRenameDrawingContext('auto');
      await this.startAutoRename();
    }
  }

  private async startAutoRename() {
    const activeDrawing = await firstValueFrom(this.drawingsFacade.selectedDrawing$);
    this.autoRenameApi.startAutoRename({
      id: activeDrawing.id,
      name: activeDrawing.name,
      imageUrl: activeDrawing.pngPath,
    });
  }

  private async reloadDrawings() {
    const estimateId = (await firstValueFrom(this.drawingsFacade.allActiveDrawings$))[0]?.estimateId;
    if (estimateId) {
      this.drawingsFacade.loadAll(estimateId);
    }
  }
}
