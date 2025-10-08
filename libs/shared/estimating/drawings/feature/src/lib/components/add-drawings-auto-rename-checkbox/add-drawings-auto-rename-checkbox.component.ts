import { Component, linkedSignal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoDirective } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-add-drawings-auto-rename-checkbox',
  templateUrl: './add-drawings-auto-rename-checkbox.component.html',
  styleUrls: ['./add-drawings-auto-rename-checkbox.component.scss'],
  imports: [CommonModule, TranslocoModule, DxTooltipModule, AngularSvgIconModule, TranslocoDirective],
})
export class AddDrawingsAutoRenameCheckboxComponent {
  readonly autoRenameChange = output<boolean>();
  readonly isDrawingExtractionEnabled = this.featureFlagsApi.getFlagStatus(
    'TruEst_LC_2DCanvas_ExtractDrawingTitleBlockInfo'
  );
  readonly autoRenameDrawings = linkedSignal<boolean>(() => this.isDrawingExtractionEnabled());

  constructor(private readonly featureFlagsApi: FeatureFlagsApi) {}

  onAutoRenameDrawingsChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.autoRenameDrawings.set(checked);
    this.autoRenameChange.emit(checked);
  }
}
