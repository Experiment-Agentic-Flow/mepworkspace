import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { SearchResult } from '@hcworkspace/shared/autocount/model';

@Component({
  selector: 'mep-autocount-search-result',
  templateUrl: './autocount-search-result.component.html',
  styleUrls: ['./autocount-search-result.component.scss'],
})
export class AutoCountSearchResultComponent implements OnInit {
  @Output() close = new EventEmitter();
  searchResult: SearchResult;

  selectedCar: number;
  cars:Array<{ id: number; name: string }>;;

  constructor() {  
    this.cars = [
        { id: 1, name: 'Volvo' },
        { id: 2, name: 'Saab' },
        { id: 3, name: 'Opel' },
        { id: 4, name: 'Audi' },
        { id: 11, name: 'Volvo' },
        { id: 21, name: 'Saab' },
        { id: 31, name: 'Opel' },
        { id: 41, name: 'Audi' },
        { id: 12, name: 'Volvo' },
        { id: 22, name: 'Saab' },
        { id: 32, name: 'Opel' },
        { id: 42, name: 'Audi' },
    ];
    this.selectedCar = this.cars[0].id;
  }

  ngOnInit(): void {}

  onClose() {
    this.close.emit();
  }

  init(selectedSearchResult: SearchResult) {
    this.searchResult = selectedSearchResult;    
  }
  
}
