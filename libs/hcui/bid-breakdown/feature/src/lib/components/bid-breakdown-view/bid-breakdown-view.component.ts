import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';;
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'hcui-bid-breakdown-view',
  templateUrl: './bid-breakdown-view.component.html',
  styleUrls: ['./bid-breakdown-view.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class BidBreakdownViewComponent { }
