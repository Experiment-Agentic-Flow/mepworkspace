import { Component, ChangeDetectionStrategy } from '@angular/core';
import { WorkshopOverviewComponent } from './workshop-overview.component';

@Component({
  selector: 'fabui-workshop-overview-page',
  standalone: true,
  imports: [WorkshopOverviewComponent],
  template: `<fabui-workshop-overview />`,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        width: 100%;
      }
    `,
  ],
})
export class WorkshopOverviewPageComponent {}
