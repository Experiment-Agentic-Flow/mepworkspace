import { Component } from '@angular/core';
import { AssemblyPriceLaborGridComponent } from '../assembly-price-labor-grid/assembly-price-labor-grid.component';

@Component({
  selector: 'mep-assembly-price-labor',
  templateUrl: './assembly-price-labor.component.html',
  styleUrls: ['./assembly-price-labor.component.scss'],
  standalone: true,
  imports: [
    AssemblyPriceLaborGridComponent
  ],
})
export class AssemblyPriceLaborComponent {
  constructor() {}
}
