import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AboutInfo } from '../../../models/about-info';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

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
  showCloseButton = false;
  userEmail: string = 'dummyuser@trimble.com';
  version: string = '1.1.1';
  constructor(public messageHandler: DotNetRequestMessageService) {
    this.getInitialData();
  }
  closeWindow() {
    this.messageHandler.sendRequest('OnCloseWindow');
    this.visible = false;
    this.close.emit();
  }

  getInitialData() {
    const response = this.messageHandler.sendRequest('OnAboutDialogClick');
    if (response != null) {
      this.userEmail = response.item1;
      this.version = response.item2;
    }
  }
}
