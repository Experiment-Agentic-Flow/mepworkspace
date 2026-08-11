import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { take } from 'rxjs';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ItemLibraryToolbarOptions } from '../../models/item-library-toolbar-options';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-item-library-toolbar',
  templateUrl: './item-library-toolbar.component.html',
  styleUrl: './item-library-toolbar.component.scss',
  imports: [DxToolbarModule, AngularSvgIconModule, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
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

  activeToolbarItem: ItemLibraryToolbarOptions = ItemLibraryToolbarOptions.TrimbleLibrary;
  isUkLicense = false;

  constructor(private featureFlagsApi: FeatureFlagsApi) {
    this.featureFlagsApi.isUkLicenseFlag$.pipe(take(1)).subscribe((isUkLicense) => {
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
