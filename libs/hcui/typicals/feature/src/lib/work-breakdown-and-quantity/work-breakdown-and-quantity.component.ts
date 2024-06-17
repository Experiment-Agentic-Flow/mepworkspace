import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from '../transloco.scope';

@Component({
  selector: 'mep-work-breakdown-and-quantity',
  templateUrl: './work-breakdown-and-quantity.component.html',
  styleUrl: './work-breakdown-and-quantity.component.scss',
  standalone: true,
  imports: [
    TranslocoDirective,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class WorkBreakdownAndQuantityComponent {

  workBreakdownStorageKey = 'typicals-panel';

}
