import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Site } from '@hcworkspace/data-models/contract-management-models';

@Component({
  selector: 'mep-sites-panel',
  templateUrl: './sites-panel.component.html',
  styleUrls: ['./sites-panel.component.scss'],
})
export class SitesPanelComponent implements OnInit {
  @Input() isPanelOpen: boolean;
  @Input() isSpinnerVisible: boolean;
  @Output() public saveSite = new EventEmitter<Site>();
  @Output() public closeSitesPanel = new EventEmitter<any>();
  siteForm: FormGroup;
  isOnSubmit: boolean;
  selectedCountry: { code: string; name: any };

  constructor(private formBuilder: FormBuilder) {}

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
    this.reset();
  }

  reset() {
    this.isOnSubmit = false;
    this.selectedCountry = null;
    this.siteForm.reset();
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
      id: '',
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
}
