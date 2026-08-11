import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';

@Component({
  selector: 'fabui-home-page',
  standalone: true,
  imports: [CommonModule, TranslocoModule, FabuiLayoutComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './home-page.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./home-page.component.scss'],
})
export class HomePageComponent {
  constructor() {}
}
