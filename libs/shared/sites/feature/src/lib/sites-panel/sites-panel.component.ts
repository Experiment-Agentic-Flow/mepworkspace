import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Site } from '@hcworkspace/shared/sites/data-access';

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
      name: this.siteForm.get('name').value
        ? this.siteForm.get('name').value.trim()
        : this.siteForm.get('name').setValue(''),
      addressLine1: this.siteForm.get('addressLine1').value
        ? this.siteForm.get('addressLine1').value.trim()
        : this.siteForm.get('addressLine1').setValue(''),
      addressLine2: this.siteForm.get('addressLine2').value
        ? this.siteForm.get('addressLine2').value.trim()
        : this.siteForm.get('addressLine2').setValue(''),
      city: this.siteForm.get('city').value
        ? this.siteForm.get('city').value.trim()
        : this.siteForm.get('city').setValue(''),
      stateProvince: this.siteForm.get('stateProvince').value
        ? this.siteForm.get('stateProvince').value.trim()
        : this.siteForm.get('stateProvince').setValue(''),
      postalCode: this.siteForm.get('postalCode').value
        ? this.siteForm.get('postalCode').value.trim()
        : this.siteForm.get('postalCode').setValue(''),
      country: this.siteForm.get('country').value
        ? this.siteForm.get('country').value.trim()
        : this.siteForm.get('country').setValue(''),
    };
    this.saveSite.emit(site);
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
