import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';
import { Observable } from 'rxjs';
import { OrdersDataAccessConfig } from '../config/orders-data-access.config';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  constructor(private httpClient: HttpClient, private config: OrdersDataAccessConfig) {}

  createOrders(createOrdersRequest: CreateOrdersRequest): Observable<string[]> {
    return this.httpClient.post<string[]>(`${this.config.procurementOrderURI}/order/createorders`, createOrdersRequest);
  }
}
