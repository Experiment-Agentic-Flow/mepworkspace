import { CUSTOM_ELEMENTS_SCHEMA, Component, Input } from '@angular/core';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from '../transloco.scope';
import { TypicalItemsGridComponent } from '../typical-items-grid/typical-items-grid.component';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-typical-items',
  standalone: true,
  imports: [TranslocoDirective, HcuiSharedLegacyUiModule, TranslocoModule, TypicalItemsGridComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './typical-items.component.html',
  styleUrl: './typical-items.component.scss',
})
export class TypicalItemsComponent {
  @Input() items: EstimateLineItem[];
  itemsStorageKey = 'typicals-items';
}
