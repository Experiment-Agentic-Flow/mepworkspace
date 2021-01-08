import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { isEmpty, TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-country-select',
  templateUrl: './country-select.component.html',
  styleUrls: ['./country-select.component.scss']
})
export class CountrySelectComponent implements OnInit {

  @Input() currentCountry: { code: string; name: any };
  @Output() selectedCountryChange = new EventEmitter<{ code:string, name:any }>();

  countries: { code:string, name:any }[];

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    this.countries = Object.entries(this.translocoService.translateObject("countries")).map(([key, value]) => ({code: key, name: value}));
    if(isEmpty(this.currentCountry.code) || isEmpty(this.currentCountry.name))
    {
      this.currentCountry = null;
    }
  }

  onSelectionChanged(event) {
    this.selectedCountryChange.emit(event.code);
  }

  searchCountryFn(term: string, item:any) {
    term = term.toLocaleLowerCase();
    const translatedCountryName:string = item.name.toLocaleLowerCase()
    return translatedCountryName.indexOf(term) > -1;
  }

}
