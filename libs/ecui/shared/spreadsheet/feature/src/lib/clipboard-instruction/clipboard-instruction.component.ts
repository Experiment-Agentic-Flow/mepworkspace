import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'twineworkspace-clipboard-instruction',
    templateUrl: './clipboard-instruction.component.html',
    styleUrls: [ 
      //'../../modals/bs-modal.css' //TODOSS - now in ui-common, do we actually need this?
    ],
  standalone: false
})
export class ClipboardInstructionComponent {
    @Output() close = new EventEmitter<boolean>();

    counter(i: number) {
        return new Array(i);
    }
}