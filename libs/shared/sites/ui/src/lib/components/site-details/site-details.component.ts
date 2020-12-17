import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Site, SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { Observable } from 'rxjs';
import { CountrySelectComponent } from '../../shared/country-select/country-select.component';

@Component({
  selector: 'mep-site-details',
  templateUrl: './site-details.component.html',
  styleUrls: ['./site-details.component.scss']
})
export class SiteDetailsComponent implements OnInit {
  siteForm: FormGroup;
  isBusy$: Observable<boolean>;
  @ViewChild('okSiteButton', { static: false }) okSiteButton: ElementRef;
  @ViewChild(CountrySelectComponent) countrySelectComponent: CountrySelectComponent;

  constructor(private formBuilder: FormBuilder, private router: Router, private sitesFacade: SitesFacade) {}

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
        stateProvince: '',
        postalCode: '',
        country: ''
      })
    });
    this.isBusy$ = this.sitesFacade.isBusy$;
  }

  onCancel() {
    this.router.navigate(['sites']);
  }

  onSubmit() {
    if (this.siteForm.invalid) {
      return;
    }
    const site: Site = {
      id: this.siteForm.get('id').value,
      name: this.siteForm.get('siteDetails.name').value.trim(),
      addressLine1: this.siteForm.get('address.addressLine1').value.trim(),
      addressLine2: this.siteForm.get('address.addressLine2').value.trim(),
      city: this.siteForm.get('address.city').value.trim(),
      stateProvince: this.siteForm.get('address.stateProvince').value.trim(),
      postalCode: this.siteForm.get('address.postalCode').value.trim(),
      country: this.siteForm.get('address.country').value.trim()
    };
    this.sitesFacade.saveSite(site);
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  onSelectedCountryChanged(event){
    this.siteForm.get('address.country').setValue(event)
  }
}
