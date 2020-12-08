import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Country } from '@hcworkspace/shared/sites/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { codes } from './country-list';

@Component({
  selector: 'mep-country-select',
  templateUrl: './country-select.component.html',
  styleUrls: ['./country-select.component.scss']
})
export class CountrySelectComponent implements OnInit {

  @Output() selectedCountryChange = new EventEmitter<Country>();

  countryCode: {code:string}[] = codes;
  countries: Country[] = [];

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    for(const element of this.countryCode) {
      this.countries.push({name: this.translocoService.translate('countries.'+element.code), code: element.code})
    }
    this.countries.sort((a, b) => this.compareCountries(a, b));
  }

  onSelectionChanged(event) {
    this.selectedCountryChange.emit(event);
  }

  searchCountryFn(term: string, item:any) {
    term = term.toLocaleLowerCase();
    const translatedCountryName:string = item.name.toLocaleLowerCase()
    return translatedCountryName.indexOf(term) > -1;
  }

  compareCountries(first: Country, second: Country)
  {
    if(first.name < second.name)
    {
      return -1;
    } else {
      return 1;
    }
  }
}
