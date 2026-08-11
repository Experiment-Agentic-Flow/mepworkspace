import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-country-select',
  templateUrl: './country-select.component.html',
  styleUrls: ['./country-select.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CountrySelectComponent implements OnInit {
  @Input() currentCountry: { code: string; name: any };
  @Input() restrictedCodes: string;
  @Output() selectedCountryChange = new EventEmitter<string>();

  countries: { code: string; name: any }[];

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    this.countries = Object.entries(this.translocoService.translateObject('countries')).map(([key, value]) => ({
      code: key,
      name: value,
    }));

    if (this.restrictedCodes) {
      const restrictedCodesArray = this.restrictedCodes.split(',');
      this.countries = this.countries.filter((c) => restrictedCodesArray.find((rc) => rc === c.code));
    }
  }

  onSelectionChanged(event) {
    if (event) {
      this.selectedCountryChange.emit(event.code);
      this.currentCountry = event;
    } else {
      this.selectedCountryChange.emit('');
      this.currentCountry = null;
    }
  }

  onSearch(event) {
    const searchTerm = event.term;
    if (searchTerm === '') {
      this.currentCountry = null;
      const emptyCode = '';
      this.selectedCountryChange.emit(emptyCode);
    }
  }

  searchCountryFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const translatedCountryName: string = item.name.toLocaleLowerCase();
    return translatedCountryName.indexOf(term) > -1;
  }
}
