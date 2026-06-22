import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-wizard-step0-selection',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './step0-selection.component.html',
  styleUrl: '../create-project-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step0SelectionComponent {
  readonly connectExistingEnabled = input(true);
  readonly modeSelected = output<'new' | 'existing'>();

  selectMode(mode: 'new' | 'existing'): void {
    if (mode === 'existing' && !this.connectExistingEnabled()) return;
    this.modeSelected.emit(mode);
  }
}
