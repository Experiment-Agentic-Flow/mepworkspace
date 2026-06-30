import { Component } from '@angular/core';
import { WorkshopOverviewComponent } from './workshop-overview.component';

@Component({
  selector: 'fabui-workshop-overview-page',
  standalone: true,
  imports: [WorkshopOverviewComponent],
  template: `<div class="page-shell"><fabui-workshop-overview /></div>`,
  styles: [
    `
      :host {
        display: block;
        flex: 1;
        min-height: 0;
      }

      .page-shell {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
        overflow: auto;
        background: var(--fab-color-surface-page, #f4f5f8);
      }
    `,
  ],
})
export class WorkshopOverviewPageComponent {}
