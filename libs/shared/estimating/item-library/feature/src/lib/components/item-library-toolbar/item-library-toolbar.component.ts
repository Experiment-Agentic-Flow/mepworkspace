import { AngularSvgIconModule } from 'angular-svg-icon';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { DxToolbarModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';
import { ItemLibraryToolbarOptions } from '../../models/item-library-toolbar-options';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { combineLatest } from 'rxjs';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  selector: 'mep-item-library-toolbar',
  templateUrl: './item-library-toolbar.component.html',
  styleUrl: './item-library-toolbar.component.scss',
  standalone: true,
  imports: [CommonModule, DxToolbarModule, AngularSvgIconModule, TranslocoDirective],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ItemLibraryToolbarComponent {
  @Output() activeToolbarItemChange = new EventEmitter<ItemLibraryToolbarOptions>();

  activeToolbarItem: ItemLibraryToolbarOptions;
  showTrimbleLibrary = false;
  isUkLicense = false;

  constructor(
    private stateService: StateService,
    private trimbleContentExplorerApi: TrimbleContentExplorerApi
  ) {
    combineLatest([this.stateService.featureTopazUserPricing$, this.trimbleContentExplorerApi.listId$])
      .pipe(take(1))
      .subscribe(([featureTopazUserPricing, listId]) => {
        this.showTrimbleLibrary = featureTopazUserPricing && !!listId;
        this.activeToolbarItem = this.showTrimbleLibrary
          ? ItemLibraryToolbarOptions.TrimbleLibrary
          : ItemLibraryToolbarOptions.CustomLibrary;
      });

    this.stateService.isUkLicenseFlag$.pipe(take(1)).subscribe((isUkLicense) => {
      this.isUkLicense = isUkLicense;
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
