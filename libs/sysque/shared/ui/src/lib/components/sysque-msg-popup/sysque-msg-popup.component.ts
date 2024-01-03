import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';

@Component({
  selector: 'sysque-msg-popup',
  templateUrl: './sysque-msg-popup.component.html',
  styleUrls: ['./sysque-msg-popup.component.scss'],
})
export class SysqueMsgPopupComponent implements OnInit {
  @Input() visible: boolean;
  @Input() applicationTitle: string = '';
  @Input() msgPopupTitle: string = '';
  @Input() msgcontent: string = '';
  @Input() dragEnabled: boolean;
  @Output() onHiding = new EventEmitter<void>();
  dummyVisible: false;
  @Input() height: number = 180;
  showCloseButton = false;
  constructor(public localStorageService: LocalStorageService) {
    this.dragEnabled = true;

    this.visible = true;
  }
  ngOnInit(): void {
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }
  public handleStorageEvent(event: StorageEvent): void {
    console.log('event', event);

    if (event.key === 'msgTitle') {
      if (JSON.parse(event.newValue) === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      this.applicationTitle = this.localStorageService.getStorage('msgTitle');
      console.log('msgTitle');
    }

    if (event.key === 'msgContent') {
      if (JSON.parse(event.newValue) === '') {
        return;
      }
      const msgresponse = JSON.parse(event.newValue);
      this.msgcontent = this.localStorageService.getStorage('msgContent');
      console.log('msgContent');
    }
  }
  onClick(): void {
    this.visible = false;
  }
}
