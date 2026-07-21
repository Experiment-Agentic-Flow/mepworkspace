import { Component, OnInit } from '@angular/core';
import mockData from './../../assets/json/mockdata.json';
import { TranslocoService } from '@jsverse/transloco';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { distinctUntilChanged, take } from 'rxjs/operators';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ConfirmationPopUp } from '@hcworkspace/sxui/settings/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Component({
  selector: 'mep-integration-settings',
  templateUrl: './integration-settings.component.html',
  styleUrls: ['./integration-settings.component.scss'],
  standalone: false,
})
export class IntegrationSettingsComponent implements OnInit {
  readonly translationBaseSelector = 'settings.settings';
  sxVisibilityOptionsData: any[] = mockData.sxVisibilityOptionsData;
  xRefOptionsData: any[] = mockData.xRefOptionsData;
  integrationStatusOptions: any[] = mockData.integrationStatusOptions;
  integrationSettingsForm: FormGroup;
  pricingIntegrationStatusText: string = '';
  stockQuantityIntegrationStatusText: string = '';
  quotesIntegrationStatusText: string = '';
  ordersIntegrationStatusText: string = '';
  isProcurementFieldsDisabled: boolean = true;
  isDirectConnectPricingEnabled: boolean = false;
  isStockQuantityEnabled: boolean = false;
  isQuotesEnabled: boolean = false;
  isOrdersEnabled: boolean = false;
  isDisablePricingPopUpVisible: boolean = false;
  confirmationPopUpData: ConfirmationPopUp;
  isCancelClicked: boolean = false;
  isDisableOrderingPopUpVisible: boolean = false;
  isDisableStockQuantityPopUpVisible: boolean = false;
  isDisableQuotesPopUpVisible: boolean = false;

  ngOnInit(): void {
    this.setupIntegrationSettingsForm();
  }

  constructor(
    private formBuilder: FormBuilder,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService
  ) {
    const disabledText = this.getTranslatedValue(`${this.translationBaseSelector}.disabled`);
    this.pricingIntegrationStatusText = disabledText;
    this.stockQuantityIntegrationStatusText = disabledText;
    this.quotesIntegrationStatusText = disabledText;
    this.ordersIntegrationStatusText = disabledText;
  }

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

    this.sxIndustriesControl.valueChanges.subscribe((newValue) => {
      if (newValue.electrical || newValue.plumbing || newValue.hvac) {
        this.electricalControl.setErrors(null);
        this.plumbingControl.setErrors(null);
        this.hvacControl.setErrors(null);
      }
    });

    this.pricingStockQuantityControl.valueChanges.subscribe((newValue) => {
      const disabledText = this.getTranslatedValue(`${this.translationBaseSelector}.disabled`);
      const inProgressText = this.getTranslatedValue(`${this.translationBaseSelector}.inProgress`);
      if (newValue.directConnectPricing) {
        this.pricingIntegrationStatusText = inProgressText;
      } else if (!newValue.directConnectPricing) {
        this.pricingIntegrationStatusText = disabledText;
      }

      if (newValue.stockQuantity) {
        this.stockQuantityIntegrationStatusText = inProgressText;
      } else if (!newValue.stockQuantity) {
        this.stockQuantityIntegrationStatusText = disabledText;
      }
    });

    this.procurementControl.valueChanges.pipe(distinctUntilChanged()).subscribe((newValue) => {
      const disabledText = this.getTranslatedValue(`${this.translationBaseSelector}.disabled`);
      const inProgressText = this.getTranslatedValue(`${this.translationBaseSelector}.inProgress`);
      if (newValue.quotes) {
        this.quotesIntegrationStatusText = inProgressText;
      } else if (!newValue.quotes) {
        this.quotesIntegrationStatusText = disabledText;
      }

      if (newValue.orders) {
        this.ordersIntegrationStatusText = inProgressText;
      } else if (!newValue.orders) {
        this.ordersIntegrationStatusText = disabledText;
      }

      if (newValue.quotes || newValue.orders) {
        this.isProcurementFieldsDisabled = false;
      } else if (!newValue.quotes && !newValue.orders) {
        this.isProcurementFieldsDisabled = true;
      }
      this.setRequiredValidator(this.isaQualifiersControl, this.isProcurementFieldsDisabled);
      this.setRequiredValidator(this.gsApplicationCodeControl, this.isProcurementFieldsDisabled);
      this.setRequiredValidator(this.interchangedQualifierControl, this.isProcurementFieldsDisabled);
      this.setRequiredValidator(this.interchangeIdControl, this.isProcurementFieldsDisabled);
      this.setRequiredValidator(this.procurementUsernameControl, this.isProcurementFieldsDisabled);
      this.setRequiredValidator(this.procurementPasswordControl, this.isProcurementFieldsDisabled);
      this.setRequiredValidator(this.procurementAccountNumberControl, this.isProcurementFieldsDisabled);
    });
  }

  setRequiredValidator(control: AbstractControl, flag: boolean) {
    if (!flag) {
      control.setValidators(Validators.required);
      control.updateValueAndValidity({ emitEvent: false });
    } else {
      control.setErrors(null);
    }
  }

  get sxIndustriesFormGroup() {
    return this.formBuilder.group({
      electrical: [false, Validators.requiredTrue],
      plumbing: [false, Validators.requiredTrue],
      hvac: [false, Validators.requiredTrue],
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

  get electricalControl() {
    return this.sxIndustriesControl.get('electrical');
  }

  get plumbingControl() {
    return this.sxIndustriesControl.get('plumbing');
  }

  get hvacControl() {
    return this.sxIndustriesControl.get('hvac');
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

  get checkParentForSxItemMatchControl() {
    return this.integrationSettingsForm.get('checkParentForSxItemMatch');
  }

  get xRefMatchControl() {
    return this.integrationSettingsForm.get('xRefMatch');
  }

  onCheckParentForSxItemMatchChange(value: boolean) {
    this.setRequiredValidator(this.xRefMatchControl, value);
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
    if (e.previousValue && !this.isCancelClicked && this.isDirectConnectPricingEnabled) {
      this.confirmationPopUpData = {
        title: this.getTranslatedValue(`${this.translationBaseSelector}.disableStockQuantity`),
        primaryText: this.getTranslatedValue(`${this.translationBaseSelector}.turnOffStockQuantityCaption`),
        secondaryText: this.getTranslatedValue(`${this.translationBaseSelector}.areYouSure`),
        primaryButtonText: this.getTranslatedValue(`${this.translationBaseSelector}.cancel`),
        secondaryButtonText: this.getTranslatedValue(`${this.translationBaseSelector}.yesDisable`),
      };
      this.isDisableStockQuantityPopUpVisible = e.previousValue;
    }
  }

  onQuotesToggleChanged(e) {
    this.isQuotesEnabled = e.value;
    this.quotesControl.setValue(e.value);
    if (e.previousValue && !this.isCancelClicked) {
      this.confirmationPopUpData = {
        title: this.getTranslatedValue(`${this.translationBaseSelector}.disableQuotes`),
        primaryText: this.getTranslatedValue(`${this.translationBaseSelector}.turnOffQuotesCaption`),
        secondaryText: this.getTranslatedValue(`${this.translationBaseSelector}.areYouSure`),
        primaryButtonText: this.getTranslatedValue(`${this.translationBaseSelector}.cancel`),
        secondaryButtonText: this.getTranslatedValue(`${this.translationBaseSelector}.yesDisable`),
      };
      this.isDisableQuotesPopUpVisible = e.previousValue;
    }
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

  onQuotesCancel() {
    this.isDisableQuotesPopUpVisible = false;
    this.isQuotesEnabled = true;
  }

  onQuotesDisable() {
    this.isDisableQuotesPopUpVisible = false;
    this.isQuotesEnabled = false;
  }

  onStockQuantityCancel() {
    this.isDisableStockQuantityPopUpVisible = false;
    this.isStockQuantityEnabled = true;
  }

  onStockQuantityDisable() {
    this.isDisableStockQuantityPopUpVisible = false;
    this.isStockQuantityEnabled = false;
  }

  getStatusColorClass(value: string) {
    return value.replace(/\s/g, '').toLocaleLowerCase();
  }

  getTranslatedValue(key: string) {
    return this.translocoService.translate(key);
  }

  onCancelIntergrationSettings() {
    const result = this.dialogService.cancelWarningConfirmation();
    result.afterClosed$.pipe(take(1)).subscribe((dialogResult) => {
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
