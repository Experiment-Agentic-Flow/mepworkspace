import { Component, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { RowHoverInitDirective } from '../../../../directives/row-hover-init.directive';
import { ModelActionsService } from '../../../../services/model-actions.service';
import { Model3D } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-version-cell-template',
  templateUrl: './version-cell-template.component.html',
  styleUrls: ['./version-cell-template.component.scss'],
  imports: [DxTooltipModule, TranslocoModule, RowHoverInitDirective],
})
export class VersionCellTemplateComponent {
  private readonly hoveredRow = signal<Element | null>(null);

  constructor(private readonly modelActionsService: ModelActionsService) {}

  public onRowHover(hovered: boolean, containerEl: HTMLElement): void {
    this.hoveredRow.set(hovered ? containerEl : null);
  }

  public isThisRowHovered(containerEl: HTMLElement): boolean {
    const hovered = this.hoveredRow();
    return !!hovered && hovered.contains(containerEl);
  }

  public onAddVersionClick(event: MouseEvent, model: Model3D): void {
    event.stopPropagation();
    this.modelActionsService.triggerAddVersion(model);
  }

  public onNewVersionAvailableClick(event: MouseEvent, model: Model3D): void {
    event.stopPropagation();
    this.modelActionsService.triggerUpdateVersion(model);
  }
}
