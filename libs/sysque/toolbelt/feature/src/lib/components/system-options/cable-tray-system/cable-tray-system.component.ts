/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Output, EventEmitter, Input, Inject, OnInit, ViewChild, HostListener, ElementRef } from '@angular/core';
import { DxSelectBoxComponent } from 'devextreme-angular';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { Observable, Subscription } from 'rxjs';
import { GlobalConstants } from '../../../constants/global-constants';
import { CABLE_TRAY_SYSTEM_FACADE_TOKEN, ICableTraySystemFacade } from '../../../../../../data-access/src/lib/domain/facades-models/cable-tray-system-facade-interface';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { SelectedPanelDataItem } from '../../../models/selected-panel-data-item';

@Component({
  selector: 'sysque-cable-tray-system',
  templateUrl: './cable-tray-system.component.html',
  styleUrls: ['./cable-tray-system.component.scss'],
})
export class CableTraySystemComponent implements OnInit {
  @Output() updateIsClearance = new EventEmitter<boolean>();
  @Output() onProjectChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() onWireFillChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() numberBoxItemsChanged: EventEmitter<any> = new EventEmitter<any>();
  @Input() isClearance: any;
  @Input() needToShow: boolean = false;
  @Input() projectList: Observable<string[]>;
  @Input() wireSpecList: Observable<string[]>;
  ProjectList$: Observable<string[]>;
  projectSubscription: Subscription;
  WireSpecList$: Observable<string[]>;
  wireSpecSubscription: Subscription;
  numberBoxItems: SysqueNumberBoxVM;
  disableApplyBtn = true;
  showApplyBtn = false;
  selectedWireFill: string;
  selectedProject: string;
  dockedState = new SysqueElectricalState();
  isProjectOpened: boolean = false;
  isWireFillOpened: boolean = false;
  selectedItem: SelectedPanelDataItem;
  @ViewChild('wireFillSelectBoxRef', { static: false }) wireFillSelectBox: DxSelectBoxComponent;
  @ViewChild('projectSelectBoxRef', { static: false }) projectSelectBox: DxSelectBoxComponent;
  @ViewChild('projectSelectBoxRef', { read: ElementRef }) projectBoxContainer: ElementRef;
  @ViewChild('wireFillSelectBoxRef', { read: ElementRef }) wireFillBoxContainer: ElementRef;

  constructor(@Inject(CABLE_TRAY_SYSTEM_FACADE_TOKEN) public facade: ICableTraySystemFacade) { }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.projectSelectBox && this.projectSelectBox.opened) {
      const clickedInside = this.projectBoxContainer.nativeElement.contains(event.target);
      if (!clickedInside) {
        this.projectSelectBox.opened = false;
        this.disableApplyBtn = true;
      }
    }
    if (this.wireFillSelectBox && this.wireFillSelectBox.opened) {
      const clickedInside = this.wireFillBoxContainer.nativeElement.contains(event.target);
      if (!clickedInside) {
        this.wireFillSelectBox.opened = false;
        if (this.selectedWireFill)
          this.disableApplyBtn = false;
      }
    }
  }

  ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.selectedProject = '';
    this.selectedWireFill = '';
    this.disableApplyBtn = true;
  }

  storageEventListener(event: StorageEvent) {
    if (!event) return;
    switch (event.key) {
      case GlobalConstants.ELEMENT_SELECTION_STATUS:
        this.enableApplyBtn(JSON.parse(event.newValue));
        break;
      case GlobalConstants.SELECTED_SYSTEM_NAME:
        this.selectedWireFill = '';
        this.disableApplyBtn = true;
        this.selectedProject = '';
        this.resetDropDown(this.projectSelectBox);
        this.resetDropDown(this.wireFillSelectBox);
        break;
    }
  }

  enableApplyBtn(newValue: string) {
    if (newValue == 'true' && (this.selectedProject) && (this.selectedWireFill)) {
      this.disableApplyBtn = false;
    } else {
      this.disableApplyBtn = true;
    }
  }

  onCableTrayValueChanged(event: any) {
    this.updateIsClearance.emit(event.detail);
  }

  onFocusOutEvent(event: any, textLabel: string) {
    this.numberBoxItems = { label: textLabel, value: event.target.value, isMetric: false };
    this.numberBoxItemsChanged.emit(this.numberBoxItems);
  }

  onProjectValueChanged(event: any) {
    if (event.value) {
      this.selectedProject = event.value;
      this.selectedWireFill = '';
      this.disableApplyBtn = true;
      this.onProjectChanged.emit(event.value);
    }
  }

  onWireFillSpecValueChanged(event: any) {
    if (event.value) {
      this.selectedWireFill = event.value;
      const selectionExist = this.facade.getLocalStorage(GlobalConstants.ELEMENT_SELECTION_STATUS);
      this.disableApplyBtn = selectionExist === 'true' ? false : true;
      this.onWireFillChanged.emit(event.value);
    }
  }

  resetDropDown(selectBox: DxSelectBoxComponent) {
    if (selectBox.instance.option('isDirty')) {
      selectBox.instance.option('isDirty', false);
      selectBox.instance.reset();
      selectBox.instance.close();
    }
    if (this.isWireFillOpened || this.isProjectOpened) {
      selectBox.instance.close();
    }
  }

  onProjectOpened() {
    this.isProjectOpened = true;
    this.disableApplyBtn = true;
    this.projectSelectBox.instance.option('isDirty', true);
    this.resetDropDown(this.wireFillSelectBox);
  }

  onWireFillSpecOpened() {
    this.wireFillSelectBox.instance.option('isDirty', true);
    this.isWireFillOpened = true;
  }

  applySelection() {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE);
    this.selectedItem = {
      selectedProjectName: this.dockedState.projectName,
      selectedPanelName: '',
      selectedCircuitLists: [],
      selectedSystemName: this.dockedState.selectedSystem,
      selectedCategory: this.dockedState.selectedCategory,
      selectedWireFillSpec: this.dockedState.wirefillSpec,
    };
    this.facade.applyPanelDataLogic(this.selectedItem, true);
  }
}
