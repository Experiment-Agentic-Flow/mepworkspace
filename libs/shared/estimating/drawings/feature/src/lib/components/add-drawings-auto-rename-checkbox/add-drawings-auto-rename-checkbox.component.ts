import { Component, computed } from '@angular/core';

import { TranslocoModule, TranslocoDirective } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { FormsModule } from '@angular/forms';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-add-drawings-auto-rename-checkbox',
  templateUrl: './add-drawings-auto-rename-checkbox.component.html',
  styleUrls: ['./add-drawings-auto-rename-checkbox.component.scss'],
  imports: [TranslocoModule, DxTooltipModule, AngularSvgIconModule, TranslocoDirective, FormsModule],
})
export class AddDrawingsAutoRenameCheckboxComponent {
  readonly isAutoRenameEnabled = this.drawingsFacade.isAutoRenameEnabled;
  readonly prefix = this.drawingsFacade.autoRenamePrefix;
  readonly suffix = this.drawingsFacade.autoRenameSuffix;

  readonly showPreview = computed(() => {
    return this.isAutoRenameEnabled() && (this.prefix().length > 0 || this.suffix().length > 0);
  });

  constructor(private drawingsFacade: DrawingsFacade) {}

  onAutoRenameDrawingsChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.drawingsFacade.setDrawingsAutoRenameCheckbox(checked);
  }

  onPrefixChange(value: string): void {
    this.drawingsFacade.setAutoRenamePrefix(value);
  }

  onSuffixChange(value: string): void {
    this.drawingsFacade.setAutoRenameSuffix(value);
  }
}
