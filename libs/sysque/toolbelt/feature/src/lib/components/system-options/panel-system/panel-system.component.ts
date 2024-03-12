/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, ElementRef, EventEmitter, HostListener, Input, NgZone, OnInit, Output, ViewChild } from '@angular/core';
import { CheckBoxConfig } from 'libs/sysque/shared/ui/src/lib/models/check-box-config';
import { PanelDetails } from '../../../models/panel-detail';
import { DxSelectBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'sysque-panel-system',
  templateUrl: './panel-system.component.html',
  styleUrls: ['./panel-system.component.scss'],
})
export class PanelSystemComponent {
  @Input() checkBoxConfigs: CheckBoxConfig[];
  @Input() addFittingMode: boolean;
  @Input() panelsList: PanelDetails[];
  @Output() panelValueChanged: EventEmitter<any> = new EventEmitter<string[]>();
  @Output() checkedCircuit: EventEmitter<any> = new EventEmitter<string[]>();
  @ViewChild(DxSelectBoxComponent) panelDxSelectBox: DxSelectBoxComponent;
  @ViewChild('panelBoxContainer', { read: ElementRef }) panelBoxContainer: ElementRef;
  @ViewChild('panelContainer') panelContainer: ElementRef;
  items: PanelDetails= new PanelDetails();
  @HostListener('document:click', ['$event'])
  onPanelFrameDocumentClick(event: MouseEvent) {
    if (this.panelDxSelectBox && this.panelDxSelectBox.opened) {
       const clickedInside = this.panelBoxContainer.nativeElement.contains(event.target);
       if (!clickedInside) {
         this.panelDxSelectBox.opened = false;
       }
     }
   }
  
  onPanelValueChanged(e: any) {
    this.items.PanelName = e.value.panelName;
    this.items.ProjectName = e.value.projectName;
    this.addFittingMode = false;
    this.panelValueChanged.emit(this.items);
  }
  getUpdatedCircuit(e: any) {
    this.checkedCircuit.emit(e);
  } 
}
