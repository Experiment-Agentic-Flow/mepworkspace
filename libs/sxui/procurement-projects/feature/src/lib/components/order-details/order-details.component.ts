import { Component, OnInit } from '@angular/core';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { Observable } from 'rxjs/internal/Observable';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  contacts$: Observable<Contact[]> = of([<any>{firstName: 'John', lastName:'Doe', email: 'johndoe@email.com'}]);
  orderStatuses: { key: string, translation: any}[];
  selectedOrderStatus: { key: string, translation: any};
  isEmailOrderToSupplierChoosen = false;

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
