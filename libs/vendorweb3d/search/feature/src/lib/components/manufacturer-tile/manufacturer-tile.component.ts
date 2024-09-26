import { Component, Input, } from '@angular/core';

@Component({
  selector: 'mep-manufacturer-tile',
  templateUrl: './manufacturer-tile.component.html',
  styleUrl: './manufacturer-tile.component.scss',
})

export class ManufacturerTileComponent {
  @Input() manufacturerName: string;
  @Input() manufacturerLogo: string;
  @Input() manufacturerId: string;
}
