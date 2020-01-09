import { Component, Input, EventEmitter, HostListener, Output } from "@angular/core";

@Component({ 
    selector: 'dx-button', template: '',
    host: { "(click)": "clicked()"}
})
export class DxButtonTestDoubleComponent {
    @Input() useSubmitBehavior;
    @Input() text;
    @Input() disabled;
    @Input() validationGroup;
    @Output() onClick = new EventEmitter<any>();;

    clicked() { this.onClick.emit(); }
}