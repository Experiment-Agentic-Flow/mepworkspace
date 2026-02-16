import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, Output } from '@angular/core';

import { MatChipsModule } from '@angular/material/chips';
import { MatChip } from '@angular/material/chips';
import { SelectionOption, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-electricaldomain-phase',
  imports: [MatChipsModule],
  templateUrl: './phase.component.html',
  styleUrls: ['./phase.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PhaseComponent {
  @Input({ required: true }) phase!: Phase;
  @Input({ required: true }) phaseOptions!: Array<SelectionOption<Phase>>;

  @Output() outPhase: EventEmitter<Phase> = new EventEmitter<Phase>();

  onClickPhase(phase: Phase): void {
    this.outPhase.emit(phase);
  }
}
