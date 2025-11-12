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
  palette: string[] = [];

  ngOnInit(): void {
    this.total = this.sections.reduce((sum, s) => sum + s.value, 0);

    this.sections.forEach(s => {
      s.percentage = +(s.value / this.total * 100).toFixed(2);
    });

    this.palette = this.sections.map(s => s.color);
  }

  customizeTooltip = (arg: any) => {
    const section = this.sections[arg.point.index];
    const formattedValue = Number(section.value).toLocaleString();
    
    return {
      html: `<div style="text-align:center;">
               <span><strong>${section.label}</strong></span>
               <div>${formattedValue} - ${section.percentage}%</div>
             </div>`
    };
  }
}