import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'twineworkspace-clipboard-instruction',
    templateUrl: './clipboard-instruction.component.html',
    styleUrls: [ 
      '../../../../../../ui-common/src/lib/components/modals/bs-modal.css'
    ],
  standalone: false
})
export class ClipboardInstructionComponent {
    @Output() close = new EventEmitter<boolean>();

    counter(i: number) {
        return new Array(i);
    }
}