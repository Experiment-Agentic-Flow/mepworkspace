/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AfterViewInit, Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';

@Component({
  selector: 'sysque-configuration-location',
  templateUrl: './configuration-location.component.html',
  styleUrls: ['./configuration-location.component.scss'],
})
export class ConfigurationLocationComponent implements AfterViewInit{
  @Input() data: ConfigurationLocationInfo
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  @ViewChild('input') public input;
  isDisabledButton: boolean = false;
  isDisabledPath: boolean = true;
  warningMessage: string;
  defaultLocation: string = "C:\\ProgramData\\BuildingData\\Support";
  alertType: string;
  showOrNotShow = false;
  showClose = false;

  ngAfterViewInit() {
    this.input.nativeElement.focus();
    this.input.nativeElement.value = this.defaultLocation;
  }

  onKey(event: any) {
    this.input += event.target.value + ' | ';
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();    
  }

  onFileSelected(event: any) {
    this.isDisabledPath = false;
    let isFolderOk = false;
    for(let i=0;i<event.target.files.length ;i++){  
      if(event.target.files[i].name.endsWith('xml') && event.target.files[i].name.includes('ElectricalSpecification')){
        isFolderOk = true;
        this.input.nativeElement.value = event.target.files[i].webkitRelativePath;
        this.input.nativeElement.focus();
        break;
      }
   }
    if(!isFolderOk){
      this.showAlert();
      this.isDisabledButton = true;
    }
  }

  onDismissClick(event: any){
    if(event)
    {
      this.height = 298;
    }
  }

  onRevertClick(){
    this.input.nativeElement.value = this.defaultLocation;
    this.input.nativeElement.focus();
  }

  hideAlert() {
    this.warningMessage = '';
    this.width = 493;
    this.height = 298;
  }

  showAlert(){
    this.warningMessage = "<div><strong>Failure</strong><br/><div><Span>Specified path doesn't contain Configuration files. Please select another path.</Span>";
    this.alertType = AlertType.WarningNextLine;
    this.showOrNotShow = true;
    this.showClose = true;  
    this.width = 539;
    this.height = 350;
  }
}
