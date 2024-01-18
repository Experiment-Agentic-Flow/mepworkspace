/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import {
  IPanelDataFacade,
  PANEL_DATA_FACADE_TOKEN,
} from '../../../../../../data-access/src/lib/domain/facades-models/panel-data-facade';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { Observable, Subscription } from 'rxjs';
import { PanelCircuitDataReturnCodes } from '../../../models/panelcircuitdata-return-codes';
import { CircuitList, PanelList, ProjectList } from '../../../models/paneldata-info';
import { LocalStorageService } from 'libs/sysque/toolbelt/utils/src/lib/local-storage/local-storage.service';

@Component({
  selector: 'hcworkspace-apply-panel-data',
  templateUrl: './apply-panel-data.component.html',
  styleUrls: ['./apply-panel-data.component.scss'],
})
export class ApplyPanelDataComponent implements OnInit {
  @Input() data: any;
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Output() close = new EventEmitter();
  projectList: ProjectList[];
  panelList: PanelList[];
  circuitList: CircuitList[];
  project: string = '';
  panel: string;
  isSuccess: boolean = false;
  isWarning: boolean = false;
  isError: boolean = false;
  project$: Observable<ProjectList[]>;
  panel$: Observable<PanelList[]>;
  circuit$: Observable<CircuitList[]>;
  validSelection$: Observable<any>;
  validSelectionSubscription: Subscription;
  projectSubscription: Subscription;
  panelSubscription: Subscription;
  circuitSubscription: Subscription;
  isValid: boolean = false;
  isApplyButtonDisabled: boolean = true;
  circuitCheck: string[] = [];
  projectIndex: number = 0;
  panelIndex: number = -1;
  componentAlertTitle: string = '';
  msgcontent: string = '';
  isShoiwWindow:boolean=false;
  constructor(
    @Inject(PANEL_DATA_FACADE_TOKEN) private panelDataFacade: IPanelDataFacade,
    @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade,
    public localStorageService: LocalStorageService,
  ) {}

  ngOnInit(): void {
    debugger;
     this.validateApplySelection();
    if (this.isValid) {
      this.project$ = this.panelDataFacade.initializeProjectData();
      this.projectSubscription = this.project$.subscribe((response) => {
        this.projectList = response;
      });
      if (
        this.projectList.length > 0 &&
        this.projectList[0].projectName != '' &&
        this.projectList[0].projectName != '--Select--' &&
        this.projectList[0].projectName != undefined &&
        this.projectList[0].projectName != null
      )
        this.project = this.projectList[0].projectName;

      this.projectList.splice(
        this.projectList.findIndex((project) => project.projectName === this.project.toString()),
        1
      );
      this.projectIndex = this.projectList.findIndex((project) => project.projectName === this.project.toString());
      this.getPanelData(true);
if(this.isShoiwWindow==false)
    this.isShoiwWindow = this.toolbeltFacade.showWindow();
     console.log(this.isShoiwWindow);
    }
  }

  ngOnDestroy(): void {
    if (this.validSelectionSubscription) {
      this.validSelectionSubscription.unsubscribe();
    }
    if (this.projectSubscription) {
      this.projectSubscription.unsubscribe();
    }
    if (this.panelSubscription) {
      this.panelSubscription.unsubscribe();
    }
    if (this.circuitSubscription) {
      this.circuitSubscription.unsubscribe();
    }
  }

  onValueChanged(event: any, circuitItemChecked: any) {
    if (event.detail && !this.circuitCheck.includes(circuitItemChecked.circuitName)) {
      this.circuitCheck.push(circuitItemChecked.circuitName);
      this.isApplyButtonDisabled = false;
    } else if (!event.detail) {
      this.circuitCheck.splice(this.circuitCheck.indexOf(circuitItemChecked.circuitName), 1);
    }
  }

  closeWindow() {
    console.log('close window');
    this.visible = false;
    this.panelDataFacade.closeWindow();
    this.close.emit();
  }

  windowResize(alertHeight: number) {
    this.panelDataFacade.windowResize(alertHeight);
    this.height = alertHeight;
  }

  onProjectValueChanged(event: any) {
    this.project = event.value.projectName;
    this.panel = '';

    this.circuitCheck = [];
    this.isWarning = false;
    this.getPanelData(false);
  }

  onPanelValueChanged(event: any) {
    this.panel = event.value.panelName;
    this.circuitCheck = [];
    this.isWarning = false;
    this.getCircuitData();
    this.windowResize(440);
  }

  getPanelData(initialize: boolean) {
    this.panel = '';

    this.panel$ = this.panelDataFacade.getPanelData(this.project, initialize);
    this.panelSubscription = this.panel$.subscribe((response) => {
      this.panelList = response;
    });

    if (
      this.panelList.length > 0 &&
      this.panelList[0].panelName != '' &&
      this.panelList[0].panelName != '--Select--' &&
      this.panelList[0].panelName != undefined &&
      this.panelList[0].panelName != null &&
      initialize
    ) {
      this.panel = this.panelList[0].panelName;
      this.panelList.splice(
        this.panelList.findIndex((panel) => panel.panelName === this.panel.toString()),
        1
      );
      this.panelIndex = this.panelList.findIndex((panel) => panel.panelName === this.panel.toString());

      console.log(this.panelIndex);
      console.log(this.panelList);
      this.getCircuitData();
    }
  }

  getCircuitData() {
    this.isWarning = false;
    if (this.project != '' && this.panel != '' && this.project != '--Select--' && this.panel != '--Select--') {
      this.circuit$ = this.panelDataFacade.getCircuitData(this.project, this.panel);
      this.circuitSubscription = this.circuit$.subscribe((response) => {
        this.circuitList = response;
      });
    }
    if (this.circuitList.filter((x) => x.isSelected).length > 0) {
      this.circuitCheck.push(...this.circuitList.filter((x) => x.isSelected).map((y) => y.circuitName.toString()));
      this.isApplyButtonDisabled = false;
    }
  }

  saveData() {
    if (this.circuitCheck.length == 0) {
      this.isWarning = true;
      this.windowResize(490);
    }
    console.log(this.circuitCheck);
  }

  validateApplySelection() {
    this.validSelection$ = this.panelDataFacade.validateSelection();
    this.validSelectionSubscription = this.validSelection$.subscribe((response) => {
      if (response == PanelCircuitDataReturnCodes.ValidSelection) {
        this.visible = true;
        this.isValid = true;
      } else if (response == PanelCircuitDataReturnCodes.SelectionMismatch) {
        this.isValid = false;
        this.visible = false;
        this.showAlertForConvertSystem(response);
      } else if (response == PanelCircuitDataReturnCodes.NoSelection) {
        this.visible = false;
        this.isValid = false;
       this.showAlertForConvertSystem(response);
      }
    });
  }

  showAlertForConvertSystem(response: any) {
    debugger;
    switch (JSON.parse(response)) {
      case PanelCircuitDataReturnCodes.Success.toString():
        this.componentAlertTitle = '';
        this.msgcontent = '';
        break;
      case PanelCircuitDataReturnCodes.NoSelection.toString():
        this.componentAlertTitle = 'Structure Selection Required...';
        this.msgcontent = 'Please Select Some Structure.';
        break;
        case PanelCircuitDataReturnCodes.SelectionMismatch.toString():
          this.componentAlertTitle = 'Selection Mismatch...';
        this.msgcontent = 'Please Select Conduits..and Try Again.';
        break;
        default:
        break;
    }
    this.localStorageService.updateStorage('msgTitle', this.componentAlertTitle);
      this.localStorageService.updateStorage('msgContent', this.msgcontent);
  }
}
