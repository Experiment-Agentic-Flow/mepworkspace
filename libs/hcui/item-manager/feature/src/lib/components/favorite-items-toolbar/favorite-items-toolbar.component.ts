import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FavoriteToolbarOptions } from '../../models/FavoriteToolbarOptions';

@Component({
  selector: 'mep-favorite-items-toolbar',
  templateUrl: './favorite-items-toolbar.component.html',
  styleUrls: ['./favorite-items-toolbar.component.scss']
})
export class FavoriteItemsToolbarComponent implements OnInit {

  @Output() activeToolbarItemChange = new EventEmitter<FavoriteToolbarOptions>();
  
  private _activeToolbarItem: FavoriteToolbarOptions;
  get activeToolbarItem() {
    return this._activeToolbarItem;
  }

  @Input() set activeToolbarItem(value: FavoriteToolbarOptions) {
    this._activeToolbarItem = value;
  }


  constructor() { }

  ngOnInit(): void {
  }

  onFavoritesoffToolbarItemClick(toolbarItem: FavoriteToolbarOptions) {
    this._activeToolbarItem = toolbarItem;
    this.activeToolbarItemChange.emit(toolbarItem);

    switch (toolbarItem) {
      case FavoriteToolbarOptions.Library:
        //this.searchClicked.emit(toolbarItem);
        break;
      case FavoriteToolbarOptions.Assemblies:
        //this.assembliesTakeoffClicked.emit(toolbarItem);
        break;
    }
  }

  get toolbarOptions() {
    return FavoriteToolbarOptions;
  }

}
