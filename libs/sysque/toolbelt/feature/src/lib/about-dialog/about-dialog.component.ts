import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { AboutInfo } from '../../../../data-access/src/lib/models/about-info';
import { Store } from '@ngrx/store';
import { SetInfoDialogVisibleAction } from '@hcworkspace/sysque/toolbelt/data-access';

@Component({
  selector: 'hcworkspace-about-dialog',
  templateUrl: './about-dialog.component.html',
  styleUrls: ['./about-dialog.component.scss'],
})

export class AboutDialogComponent {
  @Input() aboutitemsinfo: AboutInfo;
  @Input() visible: boolean;
  @Input() title: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Input() isaboutclick: boolean = false;
  aboutinfo: AboutInfo = new AboutInfo();
  constructor(private store:Store) {
    this.title = 'About SysQue';
    this.width = 740;
    this.height = 680;
    this.visible = false;
    this.dragEnabled = true;
    this.hideOnOutsideClick = false;
    this.showCloseButton = true;
    this.loadAboutInfo();
    console.log(`sysque-popup visible: ${this.visible}`)

  }

  public loadAboutInfo() {
    this.aboutinfo.companyName = "Trimble Inc";
    this.aboutinfo.productName = "SysQue Electrcial";
    this.aboutinfo.version = "1.0.2";
    this.aboutinfo.copyrights = "© Copyright 2023, Trimble Inc.";
    this.aboutinfo.useremail = "dummyuser@trimble.com";

  }
  closeWindow() {
    this.store.dispatch(SetInfoDialogVisibleAction({InfoDialogVisible: false}))
    
  }


  onHiding(){
    console.log("onHiding");
  }

  
}
