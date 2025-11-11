import { Component, Input, OnInit } from '@angular/core';
import { PieSection } from '../models/pie-section.model';

@Component({
  selector: 'mep-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
  standalone: false,
})
export class PieChartComponent implements OnInit {
  @Input() sections: PieSection[] = [];

  total: string = '0';
  radius: number = 120;  
  strokeWidth: number = 50; 
  circumference: number = 0; 
  sectionAngles: { offset: number, length: number }[] = [];

  ngOnInit(): void {
    let totalValue = this.sections.reduce((sum, s) => sum + this.parseNumber(s.value), 0);
    this.total = totalValue.toLocaleString();

    this.sections.forEach(s => {
      s.percentage = +(this.parseNumber(s.value) / totalValue * 100).toFixed(2);
    });

    this.circumference = 2 * Math.PI * this.radius;

    let offset = 0;
    const gapPx = this.circumference * 0.002;

    this.sectionAngles = this.sections.map(s => {
      const rawLength = (s.percentage! / 100) * this.circumference;
      const length = Math.max(0, rawLength - gapPx);

      const result = { offset, length };
      offset += rawLength;

      return result;
    });
  }

  private parseNumber(str: string): number {
    return Number(str.replace(/,/g, ''));
  }
}