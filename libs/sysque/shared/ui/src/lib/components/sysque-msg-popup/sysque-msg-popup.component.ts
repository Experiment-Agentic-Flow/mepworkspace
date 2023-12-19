import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { DxPopupComponent } from 'devextreme-angular';

@Component({
    selector: 'sysque-msg-popup',
    templateUrl: './sysque-msg-popup.component.html',
    styleUrls: ['./sysque-msg-popup.component.scss'],
})
export class SysqueMsgPopupComponent implements OnInit {
    @Input() visible: boolean;
    @Input() applicationTitle: string="aaaaaa";
    @Input() msgcontent: string="dddddd";
    @Input() dragEnabled: boolean;
    @Output() onHiding = new EventEmitter<void>();
dummyVisible:false;
    // @Input() width: number =500;
     @Input() height: number = 250;
    showCloseButton = false;
    constructor(  private localStorageService: LocalStorageService) {
       
console.log(this.msgcontent);
console.log(this.applicationTitle);
        this.dragEnabled = true;

        this.visible = true;
    }
    ngOnInit(): void {
       this.applicationTitle  = this.localStorageService.getStorage('msgTitle');
        console.log('msgTitle');
        console.log( this.applicationTitle);
       this.msgcontent  = this.localStorageService.getStorage('msgContent');
        console.log('msgContent');
        console.log(this.msgcontent );
       window.addEventListener('storage', this.handleStorageEvent.bind(this));
    }
    public handleStorageEvent(event: StorageEvent): void {
        console.log('event', event);
 
        if (event.key === 'msgTitle') {
          if (event.newValue === '') {
            return;
          }
          const response = JSON.parse(event.newValue);
          this.applicationTitle  = this.localStorageService.getStorage('msgTitle');
          console.log('msgTitle');
        }

        if (event.key === 'msgContent') {
            if (event.newValue === '') {
              return;
            }
            const msgresponse = JSON.parse(event.newValue);
            this.msgcontent  = this.localStorageService.getStorage('msgContent');
            console.log('msgContent');
          }
    }
    onClick(): void {
       this.visible = false;
    }
}
