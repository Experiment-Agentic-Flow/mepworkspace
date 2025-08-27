import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalculationStatus } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-calculation-status-indicator',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calculation-status-indicator.component.html',
  styleUrls: ['./calculation-status-indicator.component.scss']
})
export class CalculationStatusIndicatorComponent implements OnInit, OnChanges {
  @Input() status: CalculationStatus = CalculationStatus.NotCalculated;

  iconName: string = 'info';
  iconClass: string = 'status-notcalculated';

  ngOnInit() {
    this.updateStatus();
  }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes['status']) {
      this.updateStatus();
    }
  }

  private updateStatus(): void {
    switch (this.status) {
      case CalculationStatus.UpToDate:
        this.iconName = 'check';
        this.iconClass = 'status-uptodate';
        break;
      case CalculationStatus.OutOfDate:
        this.iconName = 'alert';
        this.iconClass = 'status-outofdate';
        break;
      case CalculationStatus.NotCalculated:
      default:
        this.iconName = 'info';
        this.iconClass = 'status-notcalculated';
        break;
    }
  }
}
