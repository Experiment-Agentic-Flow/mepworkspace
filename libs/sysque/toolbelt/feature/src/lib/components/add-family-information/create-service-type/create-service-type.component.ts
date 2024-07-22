/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { CreateServiceTypeDialogConfig } from './types';

@Component({
  selector: 'sysque-create-service-type',
  templateUrl: './create-service-type.component.html',
  styleUrl: './create-service-type.component.scss',
})
export class CreateServiceTypeComponent implements OnInit {
  @Input() config: CreateServiceTypeDialogConfig;
  @ViewChild('dialog') dialog!: ElementRef;

  public currentServiceType: string;
  public alertType = AlertType.Warning;
  public warningMessage = '';

  private alertHeight = 280;
  private alertWidth = 400;
  private withoutAlertHeight = 200;
  private withoutAlertWidth = 285;

  /**
    * Initializes the component
    */
  public ngOnInit(): void {
    this.currentServiceType = this.config.serviceTypeName;
  }

  /**
   * Change service type name
   */
  public applyChanges(): void {
    if (!this.validateServiceTypeName()) {
      return;
    }
    this.config.serviceTypeName = this.currentServiceType;
    this.config.apply();
  }

  /**
 * Validate the service type name
 */
   public validateServiceTypeName(): boolean {
    if (this.currentServiceType === '') {
      this.showAlert('Service type name cannot be empty.', AlertType.Warning);
      return false;
    }

    if (!/^[A-Za-z]/.test(this.currentServiceType)) {
      this.showAlert('Name must start with alphabet.', AlertType.Warning);
      return false;
    }

    if (this.config.serviceTypes.includes(this.currentServiceType)) {
      this.showAlert('Service type name already exists.', AlertType.Warning);
      return false;
    }
    return true;
  }

  /**
 * Discard all changes
 */
  public discardChanges(): void {
    // Reset the value
    this.currentServiceType = this.config.serviceTypeName;
  }

  /**
 * Close the dialog
 */
  public closeDialog(): void {
    this.config.close();
  }

  //#region alert
  private showAlert(message: string, alertType: AlertType): void {
    this.setDialogDimensions(this.alertHeight, this.alertWidth);
    this.warningMessage = message;
    this.alertType = alertType;
  }

  public onAlertCloseButtonClick(): void {
    this.setDialogDimensions(this.withoutAlertHeight, this.withoutAlertWidth);
    this.warningMessage = '';
  }

  private setDialogDimensions(height: number | string, width: number | string): void {
    this.dialog.nativeElement.style.height = `${height}px`;
    this.dialog.nativeElement.style.width = `${width}px`;
  }

  //#endregion
}
