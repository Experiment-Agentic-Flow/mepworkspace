import { Component, Input, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalculationStatus } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-calculation-status-indicator',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './calculation-status-indicator.component.html',
  styleUrls: ['./calculation-status-indicator.component.scss']
})
export class CalculationStatusIndicatorComponent implements OnInit {
  @Input() status: CalculationStatus = CalculationStatus.NotCalculated;

  iconName: string = 'info';
  iconClass: string = 'status-notcalculated';
  tooltip: string = 'Not calculated';

  ngOnInit() {
    this.updateStatus();
  }

  private updateStatus() {
    this.iconName = this.getIconName();
    this.iconClass = this.getIconClass();

  }

  private getIconName(): string {   
    switch (this.status) {
      case CalculationStatus.UpToDate:
        return 'check-bold';
      case CalculationStatus.OutOfDate:
        return 'alert';
      case CalculationStatus.NotCalculated:
      default:
        return 'info';
    }
  }

  private getIconClass(): string {
    switch (this.status) {
      case CalculationStatus.UpToDate:
        return 'status-uptodate';
      case CalculationStatus.OutOfDate:
        return 'status-outofdate';
      case CalculationStatus.NotCalculated:
      default:
        return 'status-notcalculated';
    }
  }
}
