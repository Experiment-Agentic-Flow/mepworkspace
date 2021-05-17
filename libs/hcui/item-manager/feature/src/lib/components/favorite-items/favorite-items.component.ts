import { Component, EventEmitter, OnInit } from '@angular/core';

@Component({
  selector: 'mep-favorite-items',
  templateUrl: './favorite-items.component.html',
  styleUrls: ['./favorite-items.component.scss']
})
export class FavoriteItemsComponent implements OnInit {

  itemSelected: EventEmitter<any>;

  hasFavouriteItems;
  isDataLoaded;

  constructor() { }

  ngOnInit(): void {
    // TODO: set these after loading/processing favorite items
    this.hasFavouriteItems = false;
    this.isDataLoaded = true;
  }

}
