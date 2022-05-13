import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  orderStatuses: { key: string, translation: any}[];
  selectedOrderStatus: { key: string, translation: any};

  constructor(private translocoService: TranslocoService) {
  }

  ngOnInit(): void {
    this.setupOrderStatuses();
  }

  private setupOrderStatuses() {
    this.orderStatuses = Object.entries(this.translocoService.translateObject('procurementProjects.projectDetails.orders.orderStatuses')).map(([key, value]) => ({
      key: key,
      translation: value,
    }));
    this.selectedOrderStatus = this.orderStatuses.find(status => status.key === 'draft');
  }
}
