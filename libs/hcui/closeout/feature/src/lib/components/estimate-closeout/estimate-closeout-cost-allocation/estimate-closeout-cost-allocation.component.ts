import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { CostAllocationGridComponent } from '../cost-allocation-grid/cost-allocation-grid.component';

@Component({
  selector: 'mep-estimate-closeout-cost-allocation',
  templateUrl: './estimate-closeout-cost-allocation.component.html',
  styleUrls: ['./estimate-closeout-cost-allocation.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    CostAllocationGridComponent
  ]
})
export class EstimateCloseoutCostAllocationComponent {
}
