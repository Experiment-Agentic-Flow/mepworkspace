import { OrderSummary } from './../../../../model/src/lib/models/order-summary.model';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  OrderLineViewModel,
  OrderViewModel,
  Paginated,
  SaveOrderRequest,
  SendOrderRequest
} from '@hcworkspace/sxui/orders/model';
import { OrdersDataAccessConfig } from '../config/orders-data-access.config';
import { delay } from 'rxjs/operators';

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

  getOrders(pageNumber: number, pageSize: number, projectId = ''): Observable<OrderSummary[]> {
    const queryParams: string[] = [];
    queryParams.push(`projectId=${projectId}`);
    queryParams.push(`PageNumber=${pageNumber}`);
    queryParams.push(`PageSize=${pageSize}`);

    const url = `http://localhost:52104/procurementorder/v2/orders/summaries?${queryParams.join('&')}`;
    return this.httpClient.get<Paginated<OrderSummary>>(url).pipe(map((pagedOrderSummaries) => pagedOrderSummaries?.items || []));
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

  sendOrder(order: OrderViewModel, orderLines: OrderLineViewModel[], emailRequest: OrderEmailRequestModel) {
    const sendOrderRequest = {
      order,
      orderLines,
      emailRequest
    } as SendOrderRequest;
    return this.httpClient.post<boolean>(`${this.config.procurementOrderURI}/order/sendorder`, sendOrderRequest);
  }

  sendDigitalOrder(order: OrderViewModel, orderLines: OrderLineViewModel[]) {
    return of(true).pipe(delay(50));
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
