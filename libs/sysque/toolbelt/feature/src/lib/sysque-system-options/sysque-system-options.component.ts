import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { SystemOptions } from '../models/system-options';
import { SystemCategories } from '../models/system-categories';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { SYSTEM_OPTIONS_FACADE_TOKEN, ISystemOptionsFacade } from '../../../../data-access/src/lib/domain/facades-models/sysque-system-options-facade-interface';
import { GlobalConstants } from '../constants/global-constants';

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
  alertHeight = 355;
  nonAlertHeight = 295;
  showOrNotShow = false;
  showClose = false;
  selectedCategory: string;
  result: any;
  systemState: any;
  categoryIndex: number = -1;
  disabled: boolean = false;
  displayExpr: string = '';
  constructor(@Inject(SYSTEM_OPTIONS_FACADE_TOKEN) private systemOptionsFacade: ISystemOptionsFacade,
    @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) { }

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
    this.validateApply();
  }

  validateApply() {
    if (this.data.buttonLabel === 'Apply') {
      this.systemState = this.systemOptionsFacade.getLocalStorageItem(GlobalConstants.SYSTEM_STATE);
      this.systemName = this.oldSystemName = (this.systemState as { selectedSystem?: string; selectedCategory?: string; })?.selectedSystem ?? '';
      this.selectedCategory = (this.systemState as { selectedSystem?: string; selectedCategory?: string; })?.selectedCategory ?? '';     
      this.categoryIndex = this.categories.findIndex((cat) => cat.text.trim() === this.selectedCategory.trim());
      console.log(this.systemName, this.oldSystemName, this.selectedCategory, this.categoryIndex);
      if (this.categoryIndex > -1) {        
        this.disabled = true;
      } else {
        this.disabled = false;
      }
    }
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
    this.systemOptionsFacade.windowResize(this.alertHeight);
    this.showOrNotShow = true;
    this.height = this.alertHeight;
    this.showAlertInput();
  }

  showAlertInput() {
    this.showClose = false;
    this.alertType = AlertType.Info;
    this.alertMessage = "<strong>Hint</strong>" + "  " + "Name must start with alphabetic character";
  }

  showAlertSelection() {
    this.showAlert();
    this.showClose = true;
    this.alertType = AlertType.Warning;
    this.alertMessage = "<strong>Failure</strong>" + "  " + "Please select System Type";
  }

  showAlertOnSystemExists() {
    this.showAlert();
    this.showClose = false;
    this.alertType = AlertType.Warning;
    this.alertMessage = "<strong>Failure</strong>" + "  " + "System name already exist.";
  }

  hideAlert() {
    this.systemOptionsFacade.windowResize(this.nonAlertHeight);
    this.showOrNotShow = false;
    this.showClose = false;
    this.alertType = '';
    this.alertMessage = '';
    this.height = this.nonAlertHeight;
  }

  createSystem() {
    console.log('create system clicked');
    if (typeof this.selectedCategory == 'undefined' && !this.selectedCategory) {
      console.log(this.selectedCategory);
      this.showAlertSelection()
    }
    else {
      this.hideAlert();
      console.log(this.systemName, this.selectedCategory);
      this.result = this.requestSystemOptions();
      if (this.result != null) {
        console.log(this.result);
        if (this.result === SystemOptionsReturnCodes.SystemExists) {
          this.showAlertOnSystemExists()
        }
        else {
          this.systemOptionsFacade.updateSystemInfo(this.systemName);
          localStorage.removeItem('systemCreationSuccess');
          localStorage.setItem('systemCreationSuccess', 'true');
          this.closeWindow();
        }
      }
    }
  }

  requestSystemOptions() {
    debugger;
    const val = this.data.buttonLabel == 'Create'
      ? this.systemOptionsFacade.requestSystemOptions('OnCreateSystemDialogClick', this.systemName, this.selectedCategory)
      : this.systemOptionsFacade.requestSystemOptions('OnRenameSystemDialogClick', this.systemName, this.selectedCategory, this.oldSystemName);

    console.log(val);
    return val;
  }

  closeWindow() {
    const response = this.systemOptionsFacade.closeWindow();
    if (response) {
      this.visible = false;
      this.close.emit();
    }
  }

  categories = SystemCategories.getSystemCategories();
}

export enum SystemOptionsReturnCodes {
  SystemExists = 0,
  Success = 1,
  Failed = 2
}