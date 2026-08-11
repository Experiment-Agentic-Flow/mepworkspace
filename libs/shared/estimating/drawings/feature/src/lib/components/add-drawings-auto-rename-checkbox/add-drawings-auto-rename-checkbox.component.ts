import { Component, computed, inject, model, ChangeDetectionStrategy } from '@angular/core';

import { TranslocoModule, TranslocoDirective } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-add-drawings-auto-rename-checkbox',
  templateUrl: './add-drawings-auto-rename-checkbox.component.html',
  styleUrls: ['./add-drawings-auto-rename-checkbox.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoModule, DxTooltipModule, AngularSvgIconModule, TranslocoDirective],
})
export class AddDrawingsAutoRenameCheckboxComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  readonly isAutoRenameEnabled = this.drawingsFacade.isAutoRenameEnabled;

  readonly prefix = model('');
  readonly suffix = model('');

  readonly showPreview = computed(() => {
    return this.isAutoRenameEnabled() && (this.prefix().length > 0 || this.suffix().length > 0);
  });

  onAutoRenameDrawingsChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.drawingsFacade.setDrawingsAutoRenameCheckbox(checked);

    if (!checked) {
      this.updatePrefix('');
      this.updateSuffix('');
    }
  }

  updatePrefix(value: string): void {
    this.prefix.set(value);
  }

  updateSuffix(value: string): void {
    this.suffix.set(value);
  }
}
