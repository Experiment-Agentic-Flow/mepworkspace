import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { RowHoverInitDirective } from '../../../../directives/row-hover-init.directive';
import { ModelActionsService } from '../../../../services/model-actions.service';
import { Model3D } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-version-icon-cell-template',
  templateUrl: './version-icon-cell-template.component.html',
  styleUrls: ['./version-icon-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DxTooltipModule, TranslocoModule, RowHoverInitDirective],
})
export class VersionIconCellTemplateComponent {
  private readonly hoveredRow = signal<Element | null>(null);

  constructor(private readonly modelActionsService: ModelActionsService) {}

  public onRowHover(hovered: boolean, containerEl: HTMLElement): void {
    this.hoveredRow.set(hovered ? containerEl : null);
  }

  public isThisRowHovered(containerEl: HTMLElement): boolean {
    const hovered = this.hoveredRow();
    return !!hovered && hovered.contains(containerEl);
  }

  public onAddVersionClick(event: Event, model: Model3D): void {
    event.stopPropagation();
    this.modelActionsService.triggerAddVersion(model);
  }

  public onNewVersionAvailableClick(event: Event, model: Model3D): void {
    event.stopPropagation();
    this.modelActionsService.triggerUpdateVersion(model);
  }
}
