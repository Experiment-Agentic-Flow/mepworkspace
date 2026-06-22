import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ShopFloorComponent } from './shop-floor.component';

@Component({
  selector: 'fabui-shop-floor-page',
  standalone: true,
  imports: [ShopFloorComponent],
  template: `<fabui-shop-floor />`,
  styles: [
    `
      :host {
        display: flex;
        flex: 1;
        min-height: 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShopFloorPageComponent {}
