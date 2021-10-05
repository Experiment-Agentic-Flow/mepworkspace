import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-annotation-properties',
  templateUrl: './annotation-properties.component.html',
  styleUrls: ['./annotation-properties.component.scss']
})
export class AnnotationPropertiesComponent implements OnInit {
  @Input() isOpen: boolean;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() annotationPropertiesCancelled = new EventEmitter();

  constructor() { }

  ngOnInit(): void {
  }

  onPanelClosed() {
    this.cancelForm();
  }
  cancelForm() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
    this.annotationPropertiesCancelled.emit();
  }
}
