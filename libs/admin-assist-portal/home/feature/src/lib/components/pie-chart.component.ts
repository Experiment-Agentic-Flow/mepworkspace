import { AfterViewInit, Component, Input, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { PieSection } from '../models/pie-section.model';
import { DxPieChartComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PieChartComponent implements OnInit, AfterViewInit {
  @Input() sections: PieSection[] = [];
  @ViewChild(DxPieChartComponent) pieChart;

  total: number = 0;
  palette: string[] = [];

  ngOnInit(): void {
    this.total = this.sections.reduce((sum, s) => sum + s.value, 0);

    this.sections.forEach((s) => {
      s.percentage = +((s.value / this.total) * 100).toFixed(2);
    });

    this.palette = this.sections.map((s) => s.color);
  }

  ngAfterViewInit() {
    if (this.pieChart && this.pieChart.instance) {
      let tooltipOptions = this.pieChart.instance._tooltip._options;

      tooltipOptions.color = '#000000';
      tooltipOptions.border = { color: '#000000' };
      tooltipOptions.font = { color: '#ffffff' };
    }
  }

  customizeTooltip = (arg: any) => {
    const section = this.sections[arg.point.index];
    const formattedValue = Number(section.value).toLocaleString();

    return {
      html: `<div style="text-align:center; display:flex; flex-direction:column;">
               <span style="color:#ffffff; font-weight: 700; font-size: 14px;">${section.label}</span>
               <span style="color:#ffffff; font-size: 14px;">${formattedValue} - ${section.percentage}%</span>
             </div>`,
    };
  };
}
