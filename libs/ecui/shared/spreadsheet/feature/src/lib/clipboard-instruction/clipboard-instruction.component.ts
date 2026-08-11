import { Component, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { PrimaryButtonComponent } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'twineworkspace-clipboard-instruction',
  templateUrl: './clipboard-instruction.component.html',
  styleUrls: ['../../../../../../ui-common/src/lib/components/modals/bs-modal.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, PrimaryButtonComponent],
})
export class ClipboardInstructionComponent {
  @Output() close = new EventEmitter<boolean>();
}
