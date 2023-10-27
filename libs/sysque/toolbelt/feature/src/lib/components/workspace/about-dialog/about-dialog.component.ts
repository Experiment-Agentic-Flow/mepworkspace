import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AboutInfo } from '../../../models/about-info';

@Component({
  selector: 'hcworkspace-about-dialog',
  templateUrl: './about-dialog.component.html',
  styleUrls: ['./about-dialog.component.scss'],
})

export class AboutDialogComponent {
  @Input() data: AboutInfo;
  @Input() visible: boolean;
  @Input() title: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Output() close = new EventEmitter();
  showCloseButton=false;

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }


}