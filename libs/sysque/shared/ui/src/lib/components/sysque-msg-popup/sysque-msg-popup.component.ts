import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { tr } from 'date-fns/locale';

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
    if (event.key === 'msgTitle') {
      if (JSON.parse(event.newValue) === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      this.applicationTitle = this.localStorageService.getStorage('msgTitle');
    }

    if (event.key === 'msgContent') {
      if (JSON.parse(event.newValue) === '') {
        return;
      }
      this.msgcontent = this.localStorageService.getStorage('msgContent');
      this.setHeight();
    }
  }

  setHeight() {
    if (this.msgcontent === undefined || this.msgcontent === null) {
      return '';
    }
    if (this.msgcontent.length < 70) {
      this.height = 180;
    } else if (this.msgcontent.length > 70 && this.msgcontent.length < 140) {
      this.height = 220;
    } else {
      this.height = 250;
    }
  }

  onClick(): void {
    this.visible = false;
  }
}
