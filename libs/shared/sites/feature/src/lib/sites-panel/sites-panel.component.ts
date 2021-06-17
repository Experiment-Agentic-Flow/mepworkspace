import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-sites-panel',
  templateUrl: './sites-panel.component.html',
  styleUrls: ['./sites-panel.component.scss'],
})
export class SitesPanelComponent implements OnInit {
  private currentSelectedSite: Site;
  @Input() isPanelOpen: boolean;
  @Input() isSpinnerVisible: boolean;
  @Output() public saveSite = new EventEmitter<Site>();
  @Output() public closeSitesPanel = new EventEmitter<any>();
  @Output() public deleteSite = new EventEmitter<string>();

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
    private transloco: TranslocoService
  ) {}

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
      this.isEdit = true;
      this.siteForm.patchValue(this.currentSelectedSite);
      if (Object.keys(this.transloco.translateObject('countries')).includes(this.currentSelectedSite.country)) {
        this.selectedCountry = {
          code: this.selectedSite.country,
          name: this.transloco.translate('countries.' + this.selectedSite.country),
        };
      } else {
        this.selectedCountry = null;
      }
    } else {
      this.isEdit = false;
      this.selectedCountry = null;
      this.reset();
    }
  }

  reset() {
    this.isOnSubmit = false;
    this.selectedCountry = null;
    if (this.siteForm) {
      this.siteForm.reset();
    }
  }

  onClosePanel() {
    this.closeSitesPanel.emit('close');
  }

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.siteForm.invalid) {
      return;
    }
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
    this.saveSite.emit(site);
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
    deleteDialog.then((dialogResult: any) => {
      if (dialogResult) {
        this.deleteSite.emit(this.currentSelectedSite.id);
      }
    });
  }

  onSelectedCountryChanged(event: string) {
    if (Object.keys(this.transloco.translateObject('countries')).includes(event)) {
      this.selectedCountry = {
        code: event,
        name: this.transloco.translate('countries.' + event),
      };
    } else {
      this.selectedCountry = null;
    }
  }
}
