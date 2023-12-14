import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'sysque-msg-popup',
    templateUrl: './sysque-msg-popup.component.html',
    styleUrls: ['./sysque-msg-popup.component.scss'],
})
export class SysqueMsgPopupComponent {
    @Input() visible: boolean;
    @Input() applicationTitle: string;
    @Input() componentTitle: string;
    @Input() dragEnabled: boolean;
    @Output() onHiding = new EventEmitter<void>();
    showCloseButton = false;
    constructor() {
        this.applicationTitle = '';
        this.componentTitle = '';

        this.dragEnabled = true;

        this.visible = false;
    }

    onClick(): void {
        alert('clicked');
        this.onHiding.emit();
    }
}
