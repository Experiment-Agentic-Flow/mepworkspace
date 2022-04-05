import { Component } from '@angular/core';

@Component({
  selector: 'mep-views-panel',
  templateUrl: './views-panel.component.html',
  styleUrls: ['./views-panel.component.scss'],
})
export class ViewsPanelComponent {
  constructor() {}

  invalidViewName(): boolean {
    return false;
  }
}
