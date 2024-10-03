import { Component, Input, } from '@angular/core';

@Component({
  selector: 'mep-manufacturer-grid',
  templateUrl: './manufacturer-grid.component.html',
  styleUrl: './manufacturer-grid.component.scss',
})

export class ManufacturerGridComponent {
  @Input() manufacturers: any[]; //TODO: change 'any' to correct type, when real data will be available
}
