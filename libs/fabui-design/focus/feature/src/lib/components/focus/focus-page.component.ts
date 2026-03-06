import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FocusComponent } from './focus.component';

@Component({
  selector: 'fabui-focus-page',
  standalone: true,
  imports: [FocusComponent],
  template: `<fabui-focus />`,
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FocusPageComponent {}
