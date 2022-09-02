import { Component, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'twineworkspace-clipboard-instruction',
    templateUrl: './clipboard-instruction.component.html',
    styleUrls: [ '../../modals/bs-modal.css' ]
})
export class ClipboardInstructionComponent {
    @Output() close = new EventEmitter<boolean>();

    counter(i: number) {
        return new Array(i);
    }
}