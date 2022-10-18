import { TranslocoService } from '@ngneat/transloco';
import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Site } from '@hcworkspace/shared/platform/mep-sites/model';

@Component({
  selector: 'mep-site-select',
  templateUrl: './site-select.component.html',
  styleUrls: ['./site-select.component.scss'],
})
export class SiteSelectComponent implements OnInit {
  @Input() allowMultipleSelection = false;
  @Input() set sites(value: Site[]) {
    this.sortedSites = value.sort((a, b) => this.compareSites(a, b));
  }
  @Input() set selectedSite(site: Site) {
    this.siteSelectForm?.reset();
    if (site && Object.keys(site).length !== 0) {
      this.siteSelectForm?.get('selectedSitesFormControl')?.setValue([site]);
    }
  }
  sortedSites: Site[];
  @Output() selectedSiteChange = new EventEmitter<Site[]>();
  @Output() createNewSite = new EventEmitter<any>();
  siteSelectForm: FormGroup;
  isMouseOnSiteSelectorFooter = false;

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {}

  ngOnInit() {
    this.siteSelectForm = this.formBuilder.group({
      selectedSitesFormControl: new FormControl(null),
    });
  }

  onSiteSelectorFooterOut() {
    this.isMouseOnSiteSelectorFooter = false;
  }

  onSiteSelectorFooterHover() {
    this.isMouseOnSiteSelectorFooter = true;
  }

  clearSelectedSites() {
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

  getCountryTranslation(site: Site) {
    let translatedCountryName = '';
    if (Object.keys(this.translocoService.translateObject('countries')).includes(site.country)) {
      translatedCountryName = this.translocoService.translate('countries.' + site.country);
    }
    return translatedCountryName;
  }

  onAdd(event: Site) {
    if (!this.allowMultipleSelection) {
      this.siteSelectForm.reset();
      this.siteSelectForm.get('selectedSitesFormControl').setValue([event]);
      const selectedSite = [event] as Site[];
      this.selectedSiteChange.emit(selectedSite);
    }
  }

  onSelectionChanged(event) {
    //for single selection the change event will be emited onAdd.
    //check allowMultipleSelection to avoid emit twice the same event
    //check event lenght to emit empty when clearing selection
    if (this.allowMultipleSelection || !event.length) {
      this.selectedSiteChange.emit(event);
    }
  }
}
