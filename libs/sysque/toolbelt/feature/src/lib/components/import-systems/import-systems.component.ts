/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import {
  IMPORT_SYSTEMS_FACADE_TOKEN,
  IImportSystemsFacade,
} from '../../../../../data-access/src/lib/domain/facades-models/import-systems-facade-interface';
import { SystemDef } from '../../../../../data-access/src/lib/domain/system-def';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { GlobalConstants } from '../../constants/global-constants';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';

@Component({
  selector: 'import-systems',
  templateUrl: './import-systems.component.html',
  styleUrls: ['./import-systems.component.scss'],
})
export class ImportSystemsComponent implements OnInit {
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();

  //#region Public members

  public systemsList: SystemDef[];
  public duplicateSystemsList: SystemDef[];
  public alertMessage = GlobalConstants.CheckSystemName;
  public alertType = AlertType.WarningError;
  public alertName = GlobalConstants.ErrorSystems;
  public inputCompleted = false;
  public importButtonName = GlobalConstants.ImportButton;
  public cancelButtonName = GlobalConstants.CancelButton;
  public areDuplicates = false;
  public showAlert = false;

  //#endregion

  //#region Private members

  private filePath: string;
  private configurationSystems: SystemDef[];
  private duplicateDialogHeight = 700;
  private duplicateDialogWidth = 780;
  private nonDuplicateDialogHeight = 560;
  private nonDuplicateDialogWidth = 350;

  //#endregion

  /**
   * Constructs a new instance of the ImportSystemsComponent
   * @param facade - The facade for the import systems
   */
  constructor(@Inject(IMPORT_SYSTEMS_FACADE_TOKEN) private facade: IImportSystemsFacade) {}

  //#region Public methods

  /**
   * Angular lifecycle method that is called after the component is initialized.
   * This method is used for initialization logic.
   */
  public ngOnInit(): void {
    this.filePath = this.facade.getLocalStorageForImportSystemsFile();
    this.systemsList = this.facade.getAllImportSystems(this.filePath);
    this.configurationSystems = this.facade.getSystemsFromConfiguration();
    this.duplicateSystemsList = this.systemsList.filter((system) =>
      this.configurationSystems.map((systemDef) => systemDef.name).includes(system.name)
    );
    this.areDuplicates = this.duplicateSystemsList.length > 0;
    this.showAlert = this.areDuplicates;

    //Resize window depending on if existing duplicate systems
    if (this.areDuplicates) {
      this.facade.windowResize(this.duplicateDialogHeight, this.duplicateDialogWidth);
    } else {
      this.facade.windowResize(this.nonDuplicateDialogHeight, this.nonDuplicateDialogWidth);
    }

    //Enable Import button if no duplicate systems
    this.inputCompleted = !this.areDuplicates;

    this.facade.showWindow();
  }

  /**
   * Handle the user input change for the new system names
   */
  public onUserInputChanged(system: SystemDef): void {
    if (!/^[a-zA-Z]/.test(system.newName)) {
      //Check if the new system name not start with alphabet
      //If it is, show error message
      system.errorMessage = this.getMessageError(GlobalConstants.Alphabet);
    } else if (system.newName === system.name) {
      //Check if the new system name is same as the old system name
      //If it is, show error message
      system.errorMessage = this.getMessageError(GlobalConstants.Same);
    } else if (this.systemsList.filter((s) => s.newName === system.newName || s.name === system.newName).length > 1) {
      //Check if the new system name is a duplicate
      //If it is, show error message
      system.errorMessage = this.getMessageError(GlobalConstants.Duplicate);
    } else {
      //If the new system name is valid, clear the error message
      system.errorMessage = '';
      this.duplicateSystemsList.find((s) => s.name === system.name).newName = system.newName;
    }

    //Enable Import button when all the new system names are valid
    this.inputCompleted =
      !this.systemsList.find((s) => !!s.errorMessage) && !this.duplicateSystemsList.find((s) => !s.newName);
  }

  /**
   * Check if the system name is a duplicate
   * @param systemName - The system name to check
   * @returns - True if the system name is a duplicate, false otherwise
   */
  public isDuplicate(systemName: string): boolean {
    //Check if the system name is in the list of duplicate systems
    return !!this.duplicateSystemsList.find((s) => s.name === systemName);
  }

  /**
   * Close the window
   */
  public closeWindow(): void {
    this.facade.closeWindow();
    this.close.emit();
  }

  /**
   * Dismiss the alert
   */
  public onDismissClick(): void {
    this.hideAlert();
  }

  /**
   * Import the systems from the selected file to configuration file
   */
  public import(): void {
    //Check if the new system names exists in the configuration
    this.systemsList.forEach((system) => {
      if (!!system.newName) {
        if (this.configurationSystems.find((s) => s.name === system.newName)) {
          system.errorMessage = this.getMessageError(GlobalConstants.Exist);
        }
      }
    });

    //Enable Import button when all the new system names are valid
    this.inputCompleted = !this.systemsList.find((s) => !!s.errorMessage);

    //If there are no duplicate systems name, import the systems
    if (this.inputCompleted) {
      //Hide the error alert
      this.hideAlert();

      //Import the systems
      this.importSystemsLogic();
    } else {
      this.showGeneralErrorAlert();
    }
  }

  //#endregion

  //#region Private methods

  /**
   * Get the error message based on the system error message
   * @param systemErrorMessage system error message to get the error message for
   * @returns the error message for the system error message
   */
  private getMessageError(systemErrorMessage: string): string {
    const errorMessage = {
      [GlobalConstants.Alphabet]: GlobalConstants.NameMustNotStartWithNumber,
      [GlobalConstants.Duplicate]: GlobalConstants.NameAlreadyInUse,
      [GlobalConstants.Exist]: GlobalConstants.SystemNameExistsInConfiguration,
      [GlobalConstants.Same]: GlobalConstants.NameAlreadyInUse,
    };
    return errorMessage[systemErrorMessage];
  }

  /**
   * Show the fail import alert
   */
  private showFailImportAlert(): void {
    this.showAlert = true;
    this.alertMessage = GlobalConstants.ImportSystemFailed;
    this.alertType = AlertType.Warning;
    this.alertName = GlobalConstants.ImportSystemTitle;
  }

  /**
   * Show the general error alert
   */
  private showGeneralErrorAlert(): void {
    this.showAlert = true;
    this.alertMessage = GlobalConstants.CheckSystemName;
    this.alertType = AlertType.WarningError;
  }

  /**
   * Hide the error alert
   */
  private hideAlert(): void {
    this.showAlert = false;
    this.alertMessage = '';
  }

  private importSystemsLogic(): void {
    //Import the systems to the configuration
    const result = this.facade.importSystemsLogic(this.systemsList, this.filePath);

    if (result === SystemManagerExportReturnCodes.ImportSuccess) {
      //If the import is successful, close the window
      localStorage.removeItem(GlobalConstants.IMPORT_SYSTEMS_SUCCESS);
      localStorage.setItem(GlobalConstants.IMPORT_SYSTEMS_SUCCESS, 'true');
      this.closeWindow();
    } else {
      //If the import fails, show an error message
      this.showFailImportAlert();
    }
  }

  //#endregion
}
