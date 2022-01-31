import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-annotation-properties',
  templateUrl: './annotation-properties.component.html',
  styleUrls: ['./annotation-properties.component.scss']
})
export class AnnotationPropertiesComponent {
  @Input() isOpen: boolean;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() showAddersElevation  = false;
  @Input() isIsometric = false;

  @Output() annotationPropertiesCancelled = new EventEmitter();

  constructor() { }

  onPanelClosed() {
    this.cancelForm();
  }
  cancelForm() {
    this.isOpen = false;
    this.annotationPropertiesCancelled.emit();
  }
}
