import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-item-description',
  templateUrl: './item-description.component.html',
  styleUrls: ['./item-description.component.scss'],
})
export class ItemDescriptionComponent  {
  @Input() description: string = "";

  constructor() {
  }
}
