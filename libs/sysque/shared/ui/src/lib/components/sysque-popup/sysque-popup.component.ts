import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'sysque-popup',
  templateUrl: './sysque-popup.component.html',
  styleUrls: ['./sysque-popup.component.css']
})
export class SysQuePopupComponent {
  @Input() visible: boolean;
  @Input() title: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() onHiding = new EventEmitter<void>();

  constructor() {
    this.title = 'Default Title';
    this.width = 500;
    this.height = 500;
    this.visible = false;
    this.dragEnabled = true;
    this.hideOnOutsideClick = false;
    this.showCloseButton = true;
  }
}