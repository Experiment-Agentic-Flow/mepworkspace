import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { SystemOptions } from '../models/system-options';
import { SystemCategories } from '../models/system-categories';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';
import { SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN, ISystemCategoryOptionsFacade } from '../../../../data-access/src/lib/domain/facades-models/sysque-system-category-options-facade-interface';
import { GlobalConstants } from '../constants/global-constants';
import { Observable } from 'rxjs';
import { SysqueElectricalState } from '../models/sysque-electrical-state';

@Component({
  selector: 'sysque-system-options',
  templateUrl: './sysque-system-category-options.component.html',
  styleUrls: ['./sysque-system-category-options.component.scss'],
})

export class SysqueSystemCategoryOptionsComponent implements OnInit {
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
  alertHeightSystem = 355;
  alertHeightCategory = 315;
  nonAlertHeightSystem = 295;
  nonAlertHeightCategory = 255;
  showOrNotShow = false;
  showClose = false;
  selectedCategory: string;
  result: Observable<SystemOptionsReturnCodes>;
  systemState: SysqueElectricalState;
  categoryIndex: number = -1;
  disabled: boolean = false;
  shown: boolean = false;
  displayExpr: string = '';
  categories = SystemCategories.getSystemCategories();
  message: string = '';
  textboxPlaceHolder: string = '';

  constructor(@Inject(SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN) private systemCategoryOptionsFacade: ISystemCategoryOptionsFacade) { }


  ngOnInit(): void {
    const words = this.componentTitle.split(' ');
    this.message = words[words.length - 1];
    if(this.message === 'Category'){
      this.shown = true;
      this.textboxPlaceHolder = 'Category Name';
    } else{
      this.textboxPlaceHolder = 'System Name';
    }
    this.systemCategoryOptionsFacade.showWindow();
    this.systemState = this.systemCategoryOptionsFacade.getSystemState();      

    this.validateApply();
  }

  validateApply() {
    if (this.data.buttonLabel === 'Apply') {
      this.systemState = this.systemCategoryOptionsFacade.getSystemState();      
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
      if(this.message === 'Category'){
        this.height = this.nonAlertHeightCategory;
      }else{
        this.height = this.nonAlertHeightSystem;
      }
    }
  }

  showAlert() {
    this.systemCategoryOptionsFacade.windowResize(this.alertHeightSystem);
    this.showOrNotShow = true;
    if(this.message === 'Category'){
      this.height = this.alertHeightCategory;
    }else{
      this.height = this.alertHeightSystem;
    }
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
    this.alertMessage = "Please select " + this.message + " Type";
  }

  showAlertOnSystemExists() {
    this.showAlert();
    this.showClose = false;
    this.alertType = AlertType.Warning;
    this.alertName = 'Failure';
    this.alertMessage = this.message + " name already exists";
  }

  hideAlert() {
    this.setNonAlertHeight();
    this.showOrNotShow = false;
    this.showClose = false;
    this.alertType = '';
    this.alertMessage = '';
  }

  setNonAlertHeight(){
    if(this.message === 'Category'){
      this.systemCategoryOptionsFacade.windowResize(this.nonAlertHeightCategory);
      this.height = this.nonAlertHeightCategory;
    }else{
      this.systemCategoryOptionsFacade.windowResize(this.nonAlertHeightSystem);
      this.height = this.nonAlertHeightSystem;
    }
  }

  create(){
    if(this.message === 'Category'){
      this.createCategory();
    } else{
      this.createSystem();
    }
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
          this.systemCategoryOptionsFacade.updateSystemInfo(this.systemName);
          this.notifyForUpdateSystemCategoryList();

          this.closeWindow();
        }
      });
    }
  }

  createCategory(){

  }

  notifyForUpdateSystemCategoryList() {
    if(this.message === 'Category'){

    }else{
      this.updateSystemList();
    }
    
  }

  updateSystemList(){
    if(this.data.buttonLabel == 'Create'){
      localStorage.removeItem(GlobalConstants.CATEGORY_CREATION_SUCCESS) ;
      localStorage.setItem(GlobalConstants.CATEGORY_CREATION_SUCCESS, 'true')
    }else{
      localStorage.removeItem(GlobalConstants.CATEGORY_RENAMED_SUCCESS) ;
      localStorage.setItem(GlobalConstants.CATEGORY_RENAMED_SUCCESS, 'true')
    }
  }

  updateCategoryList(){
    if(this.data.buttonLabel == 'Create'){
      localStorage.removeItem(GlobalConstants.SYSTEM_CREATION_SUCCESS) ;
      localStorage.setItem(GlobalConstants.SYSTEM_CREATION_SUCCESS, 'true')
    }else{
      localStorage.removeItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS) ;
      localStorage.setItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS, 'true')
    }
  }

  requestSystemOptions() {
    return this.data.buttonLabel == 'Create'
      ? this.systemCategoryOptionsFacade.requestSystemOptions('OnCreateSystemDialogClick', this.systemName, this.selectedCategory)
      : this.systemCategoryOptionsFacade.requestSystemOptions('OnRenameSystemDialogClick', this.systemName, this.selectedCategory, this.oldSystemName);   
  }

  closeWindow() {
    this.systemCategoryOptionsFacade.closeWindow();
    this.visible = false;
    this.close.emit();
  }
}

export enum SystemOptionsReturnCodes {
  SystemExists = 0,
  Success = 1,
  Failed = 2
}