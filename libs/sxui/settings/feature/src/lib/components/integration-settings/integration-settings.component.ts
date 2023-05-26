import { Component, OnInit } from '@angular/core';
import mockData from './../../assets/json/mockdata.json';
import { TranslocoService } from '@ngneat/transloco';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { distinctUntilChanged } from 'rxjs/operators';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { ConfirmationPopupService } from '../../services/confirmation-popup.service';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { ConfirmationPopUp } from '@hcworkspace/sxui/settings/model';

@Component({
  selector: 'mep-integration-settings',
  templateUrl: './integration-settings.component.html',
  styleUrls: ['./integration-settings.component.scss'],
})
export class IntegrationSettingsComponent implements OnInit {
  readonly translationBaseSelector = 'settings.settings';
  sxVisibilityOptionsData: any[] = mockData.sxVisibilityOptionsData;
  xRefOptionsData: any[] = mockData.xRefOptionsData;
  integrationStatusOptions: any[] = mockData.integrationStatusOptions;
  integrationSettingsForm: FormGroup;
  pricingIntegrationStatusText: string = 'Disabled';
  ordersIntegrationStatusText: string = 'Disabled';
  isProcurementFieldsDisabled: boolean = true;
  isDirectConnectPricingEnabled: boolean = false;
  isStockQuantityEnabled: boolean = false;
  isQuotesEnabled: boolean = false;
  isOrdersEnabled: boolean = false;
  isDisablePricingPopUpVisible: boolean = false;
  confirmationPopUpData: ConfirmationPopUp;
  isCancelClicked: boolean = false;
  isDisableOrderingPopUpVisible: boolean = false;

  ngOnInit(): void {
    this.setupIntegrationSettingsForm();
  }

  constructor(
    private formBuilder: FormBuilder,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private confirmationPopupService: ConfirmationPopupService,
    private dialogService: MepDialogService
  ) {}

  setupIntegrationSettingsForm() {
    this.integrationSettingsForm = this.formBuilder.group({
      nationalDistributor: false,
      sxVisibility: [null, Validators.required],
      sxIndustries: this.sxIndustriesFormGroup,
      checkParentForSxItemMatch: false,
      xRefMatch: [null, Validators.required],
      pricingStockQuantity: this.pricingStockQuantityFormGroup,
      procurement: this.procurementFormGroup,
    });

    setTimeout(() => {
      this.sxIndustriesControl.setValidators(Validators.required);
    }, 1000);

    this.sxIndustriesControl.valueChanges.subscribe((newValue) => {
      if (newValue.electrical || newValue.plumbing || newValue.hvac) {
        this.sxIndustriesControl.clearValidators();
      } else {
        this.sxIndustriesControl.setErrors({ required: true });
      }
    });

    this.pricingStockQuantityControl.valueChanges.subscribe((newValue) => {
      if (newValue.directConnectPricing && newValue.stockQuantity) {
        this.pricingIntegrationStatusText = 'In Progress';
      } else if (!newValue.directConnectPricing || !newValue.stockQuantity) {
        this.pricingIntegrationStatusText = 'Disabled';
      }
    });

    this.procurementControl.valueChanges.pipe(distinctUntilChanged()).subscribe((newValue) => {
      if (newValue.quotes || newValue.orders) {
        this.isProcurementFieldsDisabled = false;
        this.ordersIntegrationStatusText = 'In Progress';
      } else if (!newValue.directConnectPricing || !newValue.stockQuantity) {
        this.isProcurementFieldsDisabled = true;
        this.ordersIntegrationStatusText = 'Disabled';
      }
      this.setRequiredValidator(this.isaQualifiersControl, this.ordersIntegrationStatusText);
      this.setRequiredValidator(this.gsApplicationCodeControl, this.ordersIntegrationStatusText);
      this.setRequiredValidator(this.interchangedQualifierControl, this.ordersIntegrationStatusText);
      this.setRequiredValidator(this.interchangeIdControl, this.ordersIntegrationStatusText);
      this.setRequiredValidator(this.procurementUsernameControl, this.ordersIntegrationStatusText);
      this.setRequiredValidator(this.procurementPasswordControl, this.ordersIntegrationStatusText);
      this.setRequiredValidator(this.procurementAccountNumberControl, this.ordersIntegrationStatusText);
    });
  }

  setRequiredValidator(control: AbstractControl, type: string) {
    if (type === 'In Progress') {
      control.setValidators(Validators.required);
      control.updateValueAndValidity({ emitEvent: false });
    } else {
      control.setErrors(null);
    }
  }

  get sxIndustriesFormGroup() {
    return this.formBuilder.group({
      electrical: false,
      plumbing: false,
      hvac: false,
    });
  }

  get pricingStockQuantityFormGroup() {
    return this.formBuilder.group({
      directConnectPricing: false,
      stockQuantity: false,
      erpSystemUrl: null,
      username: null,
      password: null,
      accountNumber: null,
    });
  }

  get procurementFormGroup() {
    return this.formBuilder.group({
      quotes: false,
      orders: false,
      isaQualifiers: null,
      gsApplicationCode: null,
      interchangedQualifier: null,
      interchangeId: null,
      username: null,
      password: null,
      accountNumber: null,
    });
  }

  get sxIndustriesControl() {
    return this.integrationSettingsForm?.get('sxIndustries');
  }

  get pricingStockQuantityControl() {
    return this.integrationSettingsForm?.get('pricingStockQuantity');
  }

  get directConnectPricingControl() {
    return this.pricingStockQuantityControl.get('directConnectPricing');
  }

  get stockQuantityControl() {
    return this.pricingStockQuantityControl.get('stockQuantity');
  }

  get procurementControl() {
    return this.integrationSettingsForm?.get('procurement');
  }

  get ordersControl() {
    return this.procurementControl.get('orders');
  }

  get quotesControl() {
    return this.procurementControl.get('quotes');
  }

  get isaQualifiersControl() {
    return this.procurementControl.get('isaQualifiers');
  }

  get gsApplicationCodeControl() {
    return this.procurementControl.get('gsApplicationCode');
  }

  get interchangedQualifierControl() {
    return this.procurementControl.get('interchangedQualifier');
  }

  get interchangeIdControl() {
    return this.procurementControl.get('interchangeId');
  }

  get procurementUsernameControl() {
    return this.procurementControl.get('username');
  }

  get procurementPasswordControl() {
    return this.procurementControl.get('password');
  }

  get procurementAccountNumberControl() {
    return this.procurementControl.get('accountNumber');
  }

  onDirectPricingToggleChanged(e) {
    this.isDirectConnectPricingEnabled = e.value;
    this.directConnectPricingControl.setValue(e.value);
    if (e.previousValue && !this.isCancelClicked) {
      this.confirmationPopUpData = {
        title: this.getTranslatedValue(`${this.translationBaseSelector}.disablePricing`),
        primaryText: this.getTranslatedValue(`${this.translationBaseSelector}.turnOffPricingCaption`),
        secondaryText: this.getTranslatedValue(`${this.translationBaseSelector}.areYouSure`),
        primaryButtonText: this.getTranslatedValue(`${this.translationBaseSelector}.cancel`),
        secondaryButtonText: this.getTranslatedValue(`${this.translationBaseSelector}.yesDisable`),
      };
      this.isDisablePricingPopUpVisible = e.previousValue;
    }
  }

  onPricingCancel() {
    this.isDisablePricingPopUpVisible = false;
    this.isDirectConnectPricingEnabled = true;
  }

  onPricingDisable() {
    this.isDisablePricingPopUpVisible = false;
    this.isDirectConnectPricingEnabled = false;
    this.isStockQuantityEnabled = false;
    this.pricingStockQuantityControl.reset();
    this.pricingStockQuantityFormGroup;
  }

  onStockQuantityToggleChanged(e) {
    this.isStockQuantityEnabled = e.value;
    this.stockQuantityControl.setValue(e.value);
  }

  onQuotesToggleChanged(e) {
    this.isQuotesEnabled = e.value;
    this.quotesControl.setValue(e.value);
  }

  onOrdersToggleChanged(e) {
    this.isOrdersEnabled = e.value;
    this.ordersControl.setValue(e.value);
    if (e.previousValue && !this.isCancelClicked) {
      this.confirmationPopUpData = {
        title: this.getTranslatedValue(`${this.translationBaseSelector}.disableOrdering`),
        primaryText: this.getTranslatedValue(`${this.translationBaseSelector}.turnOffOrderingCaption`),
        secondaryText: this.getTranslatedValue(`${this.translationBaseSelector}.areYouSure`),
        primaryButtonText: this.getTranslatedValue(`${this.translationBaseSelector}.cancel`),
        secondaryButtonText: this.getTranslatedValue(`${this.translationBaseSelector}.yesDisable`),
      };
      this.isDisableOrderingPopUpVisible = e.previousValue;
    }
  }

  onOrderingCancel() {
    this.isDisableOrderingPopUpVisible = false;
    this.isOrdersEnabled = true;
  }

  onOrderingDisable() {
    this.isDisableOrderingPopUpVisible = false;
    this.isOrdersEnabled = false;
  }

  getStatusColorClass(value: string) {
    return value.replace(/\s/g, '').toLocaleLowerCase();
  }

  getTranslatedValue(key: string) {
    return this.translocoService.translate(key);
  }

  onCancelIntergrationSettings() {
    const result = this.confirmationPopupService.showConfirmationDialog();
    result.show().then((dialogResult) => {
      console.log(dialogResult);
      if (dialogResult) {
        this.onCancelForm();
      }
    });
  }

  onSaveIntergrationSettings() {
    const message = this.getTranslatedValue(`${this.translationBaseSelector}.settingsSavedSuccessfully`);
    this.toastService.success(message, 'integrationSettingsSaveToastSuccess');
  }

  onCancelForm() {
    this.isCancelClicked = true;
    this.integrationSettingsForm.reset();
    this.setupIntegrationSettingsForm();
    this.isDirectConnectPricingEnabled = false;
    this.isStockQuantityEnabled = false;
    this.isQuotesEnabled = false;
    this.isOrdersEnabled = false;
    setTimeout(() => {
      this.isCancelClicked = false;
    }, 300);
  }
}
