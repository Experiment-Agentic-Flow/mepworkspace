import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Site } from '@hcworkspace/shared/sites/data-access';

@Component({
  selector: 'mep-site-details',
  templateUrl: './site-details.component.html',
  styleUrls: ['./site-details.component.scss']
})
export class SiteDetailsComponent implements OnInit {
  siteForm: FormGroup;
  @ViewChild('okSiteButton', { static: false }) okSiteButton: ElementRef;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.siteForm = this.formBuilder.group({
      id: '',
      siteDetails: this.formBuilder.group({
        name: ['', [this.whitespaceValidator]]
      }),
      address: this.formBuilder.group({
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvinceRegion: '',
        zipPostalCode: '',
        country: ''
      })
    });
  }

  onSubmit() {
    const site: Site = {
      id: this.siteForm.get('id').value,
      name: this.siteForm.get('siteDetails.name').value.trim(),
      addressLine1: this.siteForm.get('address.addressLine1').value.trim(),
      addressLine2: this.siteForm.get('address.addressLine2').value.trim(),
      city: this.siteForm.get('address.city').value.trim(),
      stateProvinceRegion: this.siteForm.get('address.stateProvinceRegion').value.trim(),
      zipPostalCode: this.siteForm.get('address.zipPostalCode').value.trim(),
      country: this.siteForm.get('address.country').value.trim()
    };
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }
}
