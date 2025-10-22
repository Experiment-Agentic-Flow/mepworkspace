import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { DxPieChartModule } from 'devextreme-angular';

class Billionaires {
  country?: string;
  amount?: number;
}

@Component({
  selector: 'fabui-mike-test-comp3',
  standalone: true,
  templateUrl: './mike-test-comp3.component.html',
  styleUrls: ['./mike-test-comp3.component.scss'],
  imports: [CommonModule, DxPieChartModule],
})
export class MikeTestComp3Component {
  billionaires: Billionaires[] = [
    {
      country: 'China',
      amount: 1002,
    },
    {
      country: 'United States',
      amount: 716,
    },
    {
      country: 'India',
      amount: 215,
    },
    {
      country: 'United Kingdom',
      amount: 150,
    },
    {
      country: 'Germany',
      amount: 145,
    },
  ];

  constructor() {}
}
