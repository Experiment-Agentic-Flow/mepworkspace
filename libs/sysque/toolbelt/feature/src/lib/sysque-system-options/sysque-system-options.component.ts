import { ChangeDetectorRef, Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { SystemOptions } from '../models/system-options';
import { SystemCategories } from '../models/system-categories';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';
import { SYSTEM_OPTIONS_FACADE_TOKEN, ISystemOptionsFacade } from '../../../../data-access/src/lib/domain/facades-models/sysque-system-options-facade-interface';
import { GlobalConstants } from '../constants/global-constants';
import { Observable } from 'rxjs';
import { SysqueElectricalState } from '../models/sysque-electrical-state';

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
  result: Observable<SystemOptionsReturnCodes>;
  systemState: SysqueElectricalState;
  categoryIndex: number = -1;
  disabled: boolean = false;
  displayExpr: string = '';
  categories = SystemCategories.getSystemCategories();

  constructor(@Inject(SYSTEM_OPTIONS_FACADE_TOKEN) private systemOptionsFacade: ISystemOptionsFacade) { }


  ngOnInit(): void {

    this.systemOptionsFacade.showWindow();
    this.systemState = this.systemOptionsFacade.getSystemState();      

    this.validateApply();
  }

  validateApply() {

    if (this.data.buttonLabel === 'Apply') {
      this.systemState = this.systemOptionsFacade.getSystemState();      
      this.systemName = this.oldSystemName = this.systemState?.selectedSystem;
      this.selectedCategory = this.systemState?.selectedCategory;
      this.categoryIndex = this.categories.findIndex((cat) => cat.text.trim() === this.selectedCategory.trim());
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
    this.systemOptionsFacade.windowResize(this.nonAlertHeight);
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
      this.hideAlert();
      this.requestSystemOptions().subscribe((result) => {
        if (result === SystemOptionsReturnCodes.SystemExists) {
          this.showAlertOnSystemExists();
        } else {
          this.systemOptionsFacade.updateSystemInfo(this.systemName);
          this.notifyForUpdateSystemList();

          this.closeWindow();
        }
      });
    }
  }
  notifyForUpdateSystemList() {
    if(this.data.buttonLabel == 'Create'){
    localStorage.removeItem(GlobalConstants.SYSTEM_CREATION_SUCCESS) ;
    localStorage.setItem(GlobalConstants.SYSTEM_CREATION_SUCCESS, 'true')}
    else{
      localStorage.removeItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS) ;
      localStorage.setItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS, 'true')
    }
  }

  requestSystemOptions() {
    return this.data.buttonLabel == 'Create'
      ? this.systemOptionsFacade.requestSystemOptions('OnCreateSystemDialogClick', this.systemName, this.selectedCategory)
      : this.systemOptionsFacade.requestSystemOptions('OnRenameSystemDialogClick', this.systemName, this.selectedCategory, this.oldSystemName);   
  }

  closeWindow() {
    this.systemOptionsFacade.closeWindow();
    this.visible = false;
    this.close.emit();
  }

  
}

export enum SystemOptionsReturnCodes {
  SystemExists = 0,
  Success = 1,
  Failed = 2
}