import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'sysque-popup',
  templateUrl: './sysque-popup.component.html',
  styleUrls: ['./sysque-popup.component.scss']
})
export class SysQuePopupComponent {
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Output() onHiding = new EventEmitter<void>();
  showCloseButton=false;
  // @Input() dummyVisible=false;
  constructor() {
    this.applicationTitle = '';
    this.componentTitle = '';
    this.width = 500;
    this.height = 500;
    this.dragEnabled = true;
    this.hideOnOutsideClick = false;
    this.showCloseButton = false;
    this.visible = false;
  }
}