/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { ADD_NEW_SPECIFICATION_FACADE_TOKEN, IAddNewSpecificationFacade } from "../../../../../data-access/src/lib/domain/facades-models/add-new-specification-facade-interface";
import { GlobalConstants } from '../../constants/global-constants';
import { AddProjectReturnCodes } from '../../models/add-project-return-codes';
import { AddProjectInfo } from '../../models/add-project-info';

@Component({
  selector: 'add-new-specification',
  templateUrl: './add-new-specification.component.html',
  styleUrls: ['./add-new-specification.component.scss'],
})
export class AddNewSpecificationComponent implements OnInit {
    @Input() visible: boolean;
    @Input() applicationTitle: string;
    @Input() componentTitle: string;
    @Input() width: number;
    @Input() height: number;
    @Input() dragEnabled: boolean;
    @Input() hideOnOutsideClick: boolean;
    @Output() close = new EventEmitter();
    specificationName: string = '';
    isAddButtonDisabled: boolean = true;
    isAddNameValid: boolean = true;
    warningMessage: string;
    alertType: string;
    alertHeight = 280;
    nonAlertHeight = 230;

    constructor(@Inject(ADD_NEW_SPECIFICATION_FACADE_TOKEN) private facade: IAddNewSpecificationFacade) {
        this.dragEnabled = true;
        this.visible = true;
    }

    ngOnInit(): void {
        this.facade.showWindow();
    }

    onUserInputChanged() {
        this.validateAddButton();
    }

    validateAddButton() {
        if(!this.specificationName) {
            this.hideAlert();
        }
        this.isAddNameValid = /^[a-zA-Z]/.test(this.specificationName);
        this.isAddButtonDisabled = !this.isAddNameValid;
        if (!this.isAddNameValid) {
            this.showAlert(GlobalConstants.NameMustNotStartWithNumber, AlertType.Info);
        }
        if (this.specificationName.trim() === '' || this.isAddNameValid) {
            this.hideAlert();
        }
    }

    showAlert(message: string, alertType: string) {
        this.facade.windowResize(this.alertHeight);
        this.height = this.alertHeight;
        this.warningMessage = message;
        this.alertType = alertType;
    }

    hideAlert() {
        this.facade.windowResize(this.nonAlertHeight);
        this.warningMessage = '';
        this.alertType = '';
        this.height = this.nonAlertHeight;
    }

    closeWindow() {
        this.facade.closeWindow();
        this.visible = false;
        this.close.emit();
    }

    addNewSpecification(){
        switch (this.componentTitle) {
            case "Add Project":{
                this.addNewProject();
                break;
            }
        }
        
    }

    addNewProject(){
        if(!this.specificationName){
            return;
        }
        const addProjectInfo: AddProjectInfo = {
            isRename: false,
            newProjectName: this.specificationName,
            oldProjectName: ''
        };
        const result: AddProjectReturnCodes = this.facade.addProject(addProjectInfo);
        switch (result) {
            case AddProjectReturnCodes.Success:
            {
                this.showAlert(GlobalConstants.PROJECT_ADDED_SUCCESSFULLY, AlertType.Success);
                this.notifyForUpdateSystemList();
                setTimeout(() => this.closeWindow(), 4000);
                break;
            }
            case AddProjectReturnCodes.AlreadyExists:
            {
                this.showAlert(GlobalConstants.PROJECT_ALREADY_EXISTS, AlertType.Warning);
                break;
            }
            case AddProjectReturnCodes.NoInternet:
            {
                this.showAlert(GlobalConstants.NO_INTERNET, AlertType.Error);
                break;
            }
            case AddProjectReturnCodes.Error:
            {
                this.showAlert(GlobalConstants.ERROR_OCCURED, AlertType.Error);
                break;
            }
            case AddProjectReturnCodes.ServiceUnavailable:
            {
                this.showAlert(GlobalConstants.SERVICE_UNAVAILABLE, AlertType.Warning);
                break;
            }
        }
    }

    notifyForUpdateSystemList() {
        if(this.componentTitle == 'Add Project'){
            localStorage.removeItem(GlobalConstants.PROJECT_CREATION_SUCCESS) ;
            localStorage.setItem(GlobalConstants.PROJECT_CREATION_SUCCESS, 'true')
        }  
    }
}