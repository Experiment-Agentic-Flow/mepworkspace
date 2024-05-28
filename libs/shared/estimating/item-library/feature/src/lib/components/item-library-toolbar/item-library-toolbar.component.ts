import { Component, EventEmitter, Output } from '@angular/core';
import { DxToolbarModule } from 'devextreme-angular';
import { ItemLibraryToolbarOptions } from '../../models/item-library-toolbar-options';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-item-library-toolbar',
  standalone: true,
  imports: [CommonModule, DxToolbarModule, AngularSvgIconModule],
  templateUrl: './item-library-toolbar.component.html',
  styleUrl: './item-library-toolbar.component.scss',
})
export class ItemLibraryToolbarComponent {
  @Output() activeToolbarItemChange = new EventEmitter<ItemLibraryToolbarOptions>();

  activeToolbarItem: ItemLibraryToolbarOptions;
  showTrimbleLibrary = false;

  constructor(private stateService: StateService) {
    this.stateService.featureTopazUserPricing$.pipe(take(1)).subscribe((featureTopazUserPricing) => {
      this.showTrimbleLibrary = featureTopazUserPricing;
      this.activeToolbarItem = featureTopazUserPricing
        ? ItemLibraryToolbarOptions.TrimbleLibrary
        : ItemLibraryToolbarOptions.CustomLibrary;
    });
  }

  onItemLibraryToolbarItemClick(toolbarItem: ItemLibraryToolbarOptions) {
    this.activeToolbarItem = toolbarItem;
    this.activeToolbarItemChange.emit(toolbarItem);
  }

  get toolbarOptions() {
    return ItemLibraryToolbarOptions;
  }
}
