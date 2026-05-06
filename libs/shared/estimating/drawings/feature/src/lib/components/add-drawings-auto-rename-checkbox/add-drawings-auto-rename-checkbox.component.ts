import { Component, computed, signal } from '@angular/core';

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

  readonly prefix = signal('');
  readonly suffix = signal('');

  readonly showPreview = computed(() => {
    return this.isAutoRenameEnabled() && (this.prefix().length > 0 || this.suffix().length > 0);
  });

  constructor(private drawingsFacade: DrawingsFacade) {}

  onAutoRenameDrawingsChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.drawingsFacade.setDrawingsAutoRenameCheckbox(checked);

    if (!checked) {
      this.prefix.set('');
      this.suffix.set('');
    }
  }

  onPrefixChange(value: string): void {
    this.prefix.set(value);
  }

  onSuffixChange(value: string): void {
    this.suffix.set(value);
  }

  getAutoRenameValues() {
    return {
      prefix: this.prefix(),
      suffix: this.suffix()
    };
  }

  clear() {
    this.prefix.set('');
    this.suffix.set('');
  }
}
