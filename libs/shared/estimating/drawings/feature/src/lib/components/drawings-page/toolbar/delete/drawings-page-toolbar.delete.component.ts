import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { custom } from 'devextreme/ui/dialog';

@Component({
  selector: 'mep-drawings-page-toolbar-delete',
  imports: [IconButtonComponent, TranslocoPipe],
  template: `
    <mep-icon-button
      (click)="deleteSelectedDrawings()"
      [isDisabled]="isDisabled()"
      dataTestId="drawingsPageToolbarDeleteButton"
      [icon]="{ ticons: ['ticons-trash_outline'] }"
      [tooltip]="{ text: 'deleteButton' | transloco }"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarDeleteComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly translocoService = inject(TranslocoService);
  private readonly dialogService = inject(MepDialogService);

  readonly selectedDrawingIds = this.drawingsFacade.selectedDrawingIds;

  readonly isDisabled = computed(() => this.selectedDrawingIds().size === 0);

  dialogFns: DialogFnsType = { alert, custom };

  deleteSelectedDrawings() {
    const selectedDrawingIds = this.selectedDrawingIds();
    const drawingContainsAnnotations = this.drawingsFacade
      .allActiveDrawings()
      .filter((x) => selectedDrawingIds.has(x.id))
      .some((x) => x.hasAnnotations);
    if (drawingContainsAnnotations) {
      this.dialogFns
        .custom({
          messageHtml: this.translocoService.translate(
            `drawingsFeature.newDrawingList.deleteDrawing.cannotDeleteDrawing`
          ),
          buttons: [
            {
              text: this.translocoService.translate(`drawingsFeature.newDrawingList.deleteDrawing.ok`),
              elementAttr: { id: 'okButton', class: 'modal-blue-button' },
              onClick: () => true,
            },
          ],
          showTitle: false,
        })
        .show();
    } else {
      const deleteDialog = this.dialogService.deleteConfirmation();
      deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
        if (deleteConfirmed) {
          this.drawingsFacade.deleteDrawings([...selectedDrawingIds]);
        }
      });
    }
  }
}
