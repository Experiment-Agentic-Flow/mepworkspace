import { TranslocoService } from '@ngneat/transloco';
import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Site } from '@hcworkspace/shared/sites/data-access';

@Component({
  selector: 'mep-site-select',
  templateUrl: './site-select.component.html',
  styleUrls: ['./site-select.component.scss'],
})
export class SiteSelectComponent implements OnInit {
  sortedSites$: Observable<Site[]>;
  @Input() sites$: Observable<Site[]>;
  @Output() selectedSitesChange = new EventEmitter<Site[]>();
  @Output() createNewSite = new EventEmitter<any>();
  siteSelectForm: FormGroup;
  showRequiredValidatorError = false;
  isMouseOnSiteSelectorFooter = false;

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {}

  ngOnInit() {
    this.sortedSites$ = this.sites$.pipe(map((data) => data.sort((a, b) => this.compareSites(a, b))));
    this.siteSelectForm = this.formBuilder.group({
      selectedSitesFormControl: new FormControl(null),
    });
  }

  onSiteSelectorFooterOut() {
    return (this.isMouseOnSiteSelectorFooter = false);
  }

  onSiteSelectorFooterHover() {
    return (this.isMouseOnSiteSelectorFooter = true);
  }

  clearSelectedSites() {
    this.showRequiredValidatorError = false;
    this.siteSelectForm.get('selectedSitesFormControl').reset();
  }

  compareSites(first: Site, second: Site) {
    if (first.name.toLocaleLowerCase() < second.name.toLocaleLowerCase()) {
      return -1;
    }

    if (first.name.toLocaleLowerCase() > second.name.toLocaleLowerCase()) {
      return 1;
    }

    return 0;
  }

  onCreateNewSite() {
    this.createNewSite.emit();
  }

  searchSiteFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const name = item.name.toLocaleLowerCase();

    return name.indexOf(term) > -1;
  }

  getCityDetails(site: Site) {
    if (site.stateProvince) {
      return [site.city, site.stateProvince, site.postalCode].join(' ').trim();
    } else {
      return [site.city, site.postalCode].join(' ').trim();
    }
  }

  onSelectionChanged(event) {
    this.selectedSitesChange.emit(event);
  }

  getCountryTranslation(site: Site) {
    let translatedCountryName: string = '';
    if (Object.keys(this.translocoService.translateObject('countries')).includes(site.country)) {
      translatedCountryName = this.translocoService.translate('countries.' + site.country);
    }
    return translatedCountryName;
  }
}
