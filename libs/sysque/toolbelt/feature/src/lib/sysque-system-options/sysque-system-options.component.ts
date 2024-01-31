import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { SystemOptions } from '../models/system-options';
import { SystemCategories } from '../models/system-categories';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { SYSTEM_OPTIONS_FACADE_TOKEN, ISystemOptionsFacade } from '../../../../data-access/src/lib/domain/facades-models/sysque-system-options-facade-interface';

@Component({
  selector: 'sysque-system-options',
  templateUrl: './sysque-system-options.component.html',
  styleUrls: ['./sysque-system-options.component.scss'],
})

export class SysqueSystemOptionsComponent implements OnInit {
  @Input() visible: boolean;
  @Input() button: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  showCloseButton = false;
  @Input() data: SystemOptions;
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  systemName: string = '';
  oldSystemName: string = '';
  isCreateButtonDisabled: boolean = true;
  alertMessage: string;
  alertType: string;
  alertName: string;
  alertHeight = 355;
  nonAlertHeight = 295;
  showOrNotShow = false;
  showClose = false;
  selectedCategory: string;
  constructor(@Inject(SYSTEM_OPTIONS_FACADE_TOKEN) private systemOptionsFacade: ISystemOptionsFacade,
  @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) { }
 
  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
  }

  onUserInputChanged() {
    this.validateCreateButton();
  }

  getSelectedVal(event: any) {
    this.selectedCategory = event.value.text;
  }

  validateCreateButton() {
    this.isCreateButtonDisabled = !/^[a-zA-Z]/.test(this.systemName);
    if (this.isCreateButtonDisabled || this.systemName.trim() === '') {
      this.showAlert();
    }
    else {
      this.hideAlert();
    }
  }

  onDismissClick(event: any) {
    if (event) {
      this.height = this.nonAlertHeight;
    }
  }

  showAlert() {
    this.showOrNotShow = true;
    this.height = this.alertHeight;
    this.showAlertInput();
  }

  showAlertInput() {
    this.showClose = false;
    this.alertType = AlertType.Info;
    this.alertName = '';
    this.alertMessage = "Name must start with alphabetic character";
  }

  showAlertSelection() {
    this.showAlert();
    this.showClose = true;
    this.alertType = AlertType.Warning;
    this.alertName = 'Failure';
    this.alertMessage = "Please select System Type";
  }

  showAlertOnSystemExists() {
    this.showAlert();
    this.showClose = false;
    this.alertType = AlertType.Warning;
    this.alertName = 'Failure';
    this.alertMessage = "System name already exists";
  }

  hideAlert() {
    this.showOrNotShow = false;
    this.showClose = false;
    this.alertType = '';
    this.alertMessage = '';
    this.height = this.nonAlertHeight;
  }

  createSystem() {
    if (typeof this.selectedCategory == 'undefined' && !this.selectedCategory) {
      this.showAlertSelection()
    }
    else {
      //TODO: Need to implement the logic for create system
      this.hideAlert();
      console.log(this.systemName, this.selectedCategory);
      const response = this.requestSystemOptions();
      if (response != null) {
        if (response == SystemOptionsReturnCodes.SystemExists) {
          this.showAlertOnSystemExists()
        }
        else {
          this.closeWindow();
        }
      }
    }
  }

  requestSystemOptions() {
    return this.data.buttonLabel == 'Create'
      ? this.systemOptionsFacade.requestSystemOptions('OnCreateSystemDialogClick', this.systemName, this.selectedCategory)
      : this.systemOptionsFacade.requestSystemOptions('OnRenameSystemDialogClick', this.systemName, this.selectedCategory, this.oldSystemName);
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  categories = SystemCategories.getSystemCategories();
}

export enum SystemOptionsReturnCodes {
  SystemExists = 0,
  Success = 1,
  Failed = 2
}