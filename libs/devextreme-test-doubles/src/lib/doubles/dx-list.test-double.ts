import { Component, Input } from "@angular/core";

@Component({ selector: 'dx-list', template: '' })
export class DxListTestDoubleComponent {
    @Input() formData;
    @Input() items;
    @Input() itemTemplate;
    @Input() labelLocation;
    @Input() selectionMode; 
    @Input() noDataText;
    @Input() focusStateEnabled
    @Input() activeStateEnabled;
    @Input() visible;
    @Input() dataSource;
    @Input() selectedItemKeys;
    @Input() showSelectionControls
}