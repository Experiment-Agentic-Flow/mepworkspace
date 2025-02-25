import { Component, Input, } from '@angular/core';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';

@Component({
  selector: 'mep-manufacturer-grid',
  templateUrl: './manufacturer-grid.component.html',
  styleUrl: './manufacturer-grid.component.scss',
  standalone: false
})

export class ManufacturerGridComponent {
  @Input() manufacturers: Manufacturer[];
  @Input() redirectLink: string;
}
