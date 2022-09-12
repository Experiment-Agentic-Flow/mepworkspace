import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  CreateOrdersRequest,
  OrderLineViewModel,
  OrderViewModel,
  SaveOrderRequest,
} from '@hcworkspace/sxui/orders/model';
import { OrdersDataAccessConfig } from '../config/orders-data-access.config';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  constructor(private httpClient: HttpClient, private config: OrdersDataAccessConfig) {}

  createOrders(createOrdersRequest: CreateOrdersRequest): Observable<string[]> {
    return this.httpClient.post<string[]>(`${this.config.procurementOrderURI}/order/createorders`, createOrdersRequest);
  }

  deleteOrder(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.config.procurementOrderURI}/order/${id}`);
  }

  getOrderById(id: string): Observable<OrderViewModel> {
    return this.httpClient.get<OrderViewModel>(`${this.config.procurementOrderURI}/order/${id}`);
  }

  getOrders(projectId: string = ''): Observable<OrderViewModel[]> {
    return this.httpClient.get<OrderViewModel[]>(`${this.config.procurementOrderURI}/order?projectId=${projectId}`);
  }

  getOrderLinesByOrderId(orderId: string): Observable<OrderLineViewModel[]> {
    return this.httpClient.get<OrderLineViewModel[]>(
      `${this.config.procurementOrderURI}/orderline/getorderlinesbyorderid/${orderId}`
    );
  }

  saveOrder(order: OrderViewModel, orderLines: OrderLineViewModel[]): Observable<boolean> {
    const saveOrderRequest = {
      order,
      orderLines,
    } as SaveOrderRequest;
    return this.httpClient.post<boolean>(`${this.config.procurementOrderURI}/order/saveorder`, saveOrderRequest);
  }

  calculateOrderLineTotalPrice(unitPrice: number, uom: number, newQuantity: number): Observable<number> {
    const request = {
      unitPrice: unitPrice,
      uom: uom,
      quantity: newQuantity,
    };
    return this.httpClient.post<number>(`${this.config.procurementOrderURI}/orderline/calculatetotalprice`, request);
  }
}
