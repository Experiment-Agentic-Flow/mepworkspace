import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';

@Component({
  selector: 'mep-manufacturer-grid',
  templateUrl: './manufacturer-grid.component.html',
  styleUrl: './manufacturer-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManufacturerGridComponent {
  @Input() manufacturers: Manufacturer[];
  @Input() redirectLink: string;
}
