/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AfterViewInit, Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { SysqueAlertComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';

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

  onDismissClick(){
    this.hideAlert();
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
    this.warningMessage = "<strong>Failure</strong>" + "  " + "Specified path doesn't contain Configuration files. Please select another path.";
    let alertComponent = new SysqueAlertComponent();
    alertComponent.message = this.warningMessage;
    alertComponent.isDissmisible = true;
    alertComponent.type = "warning";
    this.width = 539;
    this.height = 350;
  }
}
