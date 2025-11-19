import { Component, Output, EventEmitter } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgFor } from '@angular/common';
import { PrimaryButtonComponent } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'twineworkspace-clipboard-instruction',
  templateUrl: './clipboard-instruction.component.html',
  styleUrls: [ 
    '../../../../../../ui-common/src/lib/components/modals/bs-modal.css'
],
  imports: [TranslocoDirective, NgFor, PrimaryButtonComponent]
})
export class ClipboardInstructionComponent {
    @Output() close = new EventEmitter<boolean>();

    counter(i: number) {
        return new Array(i);
    }
}