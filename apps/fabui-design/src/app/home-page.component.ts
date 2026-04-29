import { Component } from '@angular/core';
import { HomeDashboardComponent } from '@hcworkspace/fabui-design/home/feature';

@Component({
  selector: 'fabui-home-page',
  standalone: true,
  imports: [HomeDashboardComponent],
  template: `<fabui-home-dashboard />`,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
      }
    `,
  ],
})
export class HomePageComponent {}
