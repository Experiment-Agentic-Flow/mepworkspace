import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  Input,
  Output,
  input,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslocoService } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

defineCustomElements();

@Component({
  selector: 'mep-electricaldomain-override-button',
  imports: [CommonModule, FormsModule, MatTooltipModule, MatIconModule],
  templateUrl: './override-buttons.component.html',
  styleUrls: ['./override-buttons.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class OverrideButtonsComponent {
  @Input() shouldOverride!: boolean;
  @Input() lockBtnToolTip: string | undefined | null;
  @Input() unlockBtnToolTip: string | undefined | null;
  @Input() isInputEnabledValue: boolean = true;

  @Output() updateOverride: EventEmitter<boolean> = new EventEmitter();

  constructor(translocoService: TranslocoService) {
    this.lockBtnToolTip = this.lockBtnToolTip ?? translocoService.translate('common.overrideButtons.auto');
    this.unlockBtnToolTip = this.unlockBtnToolTip ?? translocoService.translate('common.overrideButtons.manual');
  }

  onUpdateOverride(overrideValue: boolean): void {
    this.updateOverride.emit(overrideValue);
  }
}
