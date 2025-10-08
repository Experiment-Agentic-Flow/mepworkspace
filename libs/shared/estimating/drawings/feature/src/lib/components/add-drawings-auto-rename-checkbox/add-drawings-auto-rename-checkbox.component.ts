import { Component, computed, linkedSignal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoDirective } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-add-drawings-auto-rename-checkbox',
  templateUrl: './add-drawings-auto-rename-checkbox.component.html',
  styleUrls: ['./add-drawings-auto-rename-checkbox.component.scss'],
  imports: [CommonModule, TranslocoModule, DxTooltipModule, AngularSvgIconModule, TranslocoDirective],
})
export class AddDrawingsAutoRenameCheckboxComponent {
  readonly isDrawingExtractionEnabled = this.featureFlagsApi.getFlagStatus(
    'TruEst_LC_2DCanvas_ExtractDrawingTitleBlockInfo'
  );
  //readonly autoRenameDrawings = linkedSignal<boolean>(() => this.isDrawingExtractionEnabled());

   readonly isAutoRenameEnabled = this.drawingsFacade.isAutoRenameEnabled;



  constructor(
    private readonly featureFlagsApi: FeatureFlagsApi,
    private drawingsFacade: DrawingsFacade
  ) {}

  onAutoRenameDrawingsChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.drawingsFacade.setDrawingsAutoRenameCheckbox(checked);
  }
}
