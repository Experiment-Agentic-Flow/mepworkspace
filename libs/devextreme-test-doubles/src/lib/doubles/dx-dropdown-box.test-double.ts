import { Component, Input } from "@angular/core";

@Component({ selector: 'dx-dx-drop-down-box', template: '' })
export class DxDropDownBoxTestDoubleComponent {
    @Input() placeholder;
    @Input() dataSource;
}