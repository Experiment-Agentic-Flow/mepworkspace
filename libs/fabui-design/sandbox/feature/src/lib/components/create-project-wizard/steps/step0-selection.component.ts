import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'fabui-wizard-step0-selection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step0-selection.component.html',
  styleUrl: '../create-project-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step0SelectionComponent {
  // Outputs
  readonly modeSelected = output<'new' | 'existing'>();

  // Methods
  selectMode(mode: 'new' | 'existing'): void {
    this.modeSelected.emit(mode);
  }
}
