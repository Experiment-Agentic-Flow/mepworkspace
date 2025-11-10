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

  total: number = 0;
  radius: number = 120;  
  strokeWidth: number = 50; 
  circumference: number = 0; 
  sectionAngles: { offset: number, length: number }[] = [];

  ngOnInit(): void {
    this.total = this.sections.reduce((sum, s) => sum + s.value, 0);

    this.sections.forEach(s => {
      s.percentage = +(s.value / this.total * 100).toFixed(2);
    });

    this.sections.sort((a, b) => a.value - b.value);
    this.circumference = 2 * Math.PI * this.radius;

    let offset = 0;
    const gapPx = 2.5;

    this.sectionAngles = this.sections.map(s => {
      const rawLength = (s.percentage! / 100) * this.circumference;
      const length = rawLength - gapPx;
      const result = { offset, length };
      offset += rawLength;
      
      return result;
    });
  }
}