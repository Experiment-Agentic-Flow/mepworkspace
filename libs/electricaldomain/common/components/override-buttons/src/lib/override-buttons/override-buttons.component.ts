import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';

defineCustomElements()

@Component({
  selector: "mep-electricaldomain-override-button",
  standalone: true,
  imports: [CommonModule, FormsModule, MatTooltipModule, MatIconModule],
  templateUrl: './override-buttons.component.html',
  styleUrls: ['./override-buttons.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})

export class OverrideButtonsComponent {

  @Input() shouldOverride! : boolean;
  @Input() lockBtnToolTip: string = "Auto";
  @Input() unlockBtnToolTip: string = "Manual";

  @Output() updateOverride: EventEmitter<boolean> = new EventEmitter();

  onUpdateOverride(overrideValue: boolean): void {
    this.updateOverride.emit(overrideValue);
  }

}
