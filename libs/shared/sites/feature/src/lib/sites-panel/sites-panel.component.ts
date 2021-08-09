import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-sites-panel',
  templateUrl: './sites-panel.component.html',
  styleUrls: ['./sites-panel.component.scss'],
})
export class SitesPanelComponent implements OnInit {
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  private currentSelectedSite: Site;
  @Input() isPanelOpen: boolean;
  @Input() isSpinnerVisible: boolean;
  @Output() public saveSite = new EventEmitter<Site>();
  @Output() public closeSitesPanel = new EventEmitter<any>();
  @Output() public deleteSite = new EventEmitter<string>();
  @Output() public siteChanged = new EventEmitter<{ isChangedForm: boolean; isEdit: boolean }>();

  @Input('selectedSite') set selectedSite(value: Site) {
    this.currentSelectedSite = value;

    if (this.isPanelOpen) {
      this.onOpenPanel();
    }
  }
  get selectedSite(): Site {
    return this.currentSelectedSite;
  }

  siteForm: FormGroup;
  isOnSubmit: boolean;
  selectedCountry: { code: string; name: any };
  isEdit = false;

  constructor(
    private formBuilder: FormBuilder,
    private confirmationDialog: ConfirmationDialog,
    private transloco: TranslocoService,
    private sitesStateService: StateService
  ) {
    this.isNewApplicationNavigationEnabled$ = this.sitesStateService.featureNewApplicationNavigation$;
  }

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.siteForm = this.formBuilder.group({
      id: [],
      name: ['', [this.whitespaceValidator]],
      addressLine1: [],
      addressLine2: [],
      city: [],
      stateProvince: [],
      postalCode: [],
      country: [],
    });
  }

  onOpenPanel() {
    if (this.currentSelectedSite && this.currentSelectedSite.id) {
      this.dialogResult(this.resetAndPatch.bind(this), true);
    } else {
      this.dialogResult(this.reset.bind(this), false);
    }
  }

  reset() {
    this.isOnSubmit = false;
    this.selectedCountry = null;
    this.updateChangedObject(false);
    if (this.siteForm) {
      this.siteForm.reset();
    }
  }

  onClosePanel() {
    this.siteForm.reset();
    this.closeSitesPanel.emit('close');
  }

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.siteForm.invalid) {
      return;
    }
    this.saveSite.emit(this.getSiteFromForm());
  }

  getFormValue(formControl: string): string {
    return this.siteForm.get(formControl).value ? this.siteForm.get(formControl).value.trim() : '';
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  public get siteName() {
    return this.siteForm.get('name');
  }

  public get showWarningForInvalidSiteName() {
    return this.siteName.invalid && this.isOnSubmit;
  }

  onDelete() {
    const deleteDialog = this.confirmationDialog.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe(dialogResult => {
      if (dialogResult) {
        this.deleteSite.emit(this.currentSelectedSite.id);
      }
    });
  }

  quitDialog() {
    return this.isEdit
      ? this.confirmationDialog.quitEditConfirmation()
      : this.confirmationDialog.quitCreateConfirmation();
  }

  updateChangedObject(isChangedForm: boolean) {
    const changedObject = { isChangedForm: isChangedForm, isEdit: this.isEdit };
    this.siteChanged.emit(changedObject);
  }

  //Happens when you change any field on the form, except the country select.
  onChange($event) {
    this.updateChangedObject(true);
  }

  get isSiteFormChanged() {
    const { dirty, touched } = this.siteForm;
    return dirty && touched;
  }

  getSiteFromForm(): Site {
    const site: Site = {
      id: this.getFormValue('id'),
      name: this.getFormValue('name'),
      addressLine1: this.getFormValue('addressLine1'),
      addressLine2: this.getFormValue('addressLine2'),
      city: this.getFormValue('city'),
      stateProvince: this.getFormValue('stateProvince'),
      postalCode: this.getFormValue('postalCode'),
      country: this.getFormValue('country'),
    };
    return site;
  }

  dialogResult(callback: () => any, isEdit: boolean): void {
    if (this.isSiteFormChanged) {
      this.quitDialog().afterClosed$.subscribe((dialogResult: any) => {
        if (dialogResult) {
          this.isEdit = isEdit;
          this.updateChangedObject(false);
          callback();
        } else {
          this.currentSelectedSite = this.getSiteFromForm();
        }
      });
    } else {
      callback();
      this.isEdit = isEdit;
    }
  }

  resetAndPatch() {
    this.reset();
    this.siteForm.patchValue(this.currentSelectedSite);
    if (Object.keys(this.transloco.translateObject('countries')).includes(this.currentSelectedSite.country)) {
      this.selectedCountry = {
        code: this.selectedSite.country,
        name: this.transloco.translate('countries.' + this.selectedSite.country),
      };
    } else {
      this.selectedCountry = null;
    }
  }

  //Happens when you change the country select.
  onSelectedCountryChanged(countryCode: string) {
    this.updateChangedObject(true);
    if (Object.keys(this.transloco.translateObject('countries')).includes(countryCode)) {
      this.selectedCountry = {
        code: countryCode,
        name: this.transloco.translate('countries.' + countryCode),
      };
    } else {
      this.selectedCountry = null;
    }
  }
}
