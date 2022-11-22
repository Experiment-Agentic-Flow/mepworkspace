import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  OrderLineViewModel,
  OrderSummary,
  OrderViewModel,
  Paginated,
  SaveOrderRequest,
  SendOrderRequest
} from '@hcworkspace/sxui/orders/model';
import { OrdersDataAccessConfig } from '../config/orders-data-access.config';
import { delay } from 'rxjs/operators';

const defaultVersion = "v1";

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  constructor(private httpClient: HttpClient, private config: OrdersDataAccessConfig) {}

  createOrders(createOrdersRequest: CreateOrdersRequest): Observable<string[]> {
    return this.httpClient.post<string[]>(`${this.config.procurementOrderURI}/${defaultVersion}/order/createorders`, createOrdersRequest);
  }

  deleteOrder(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.config.procurementOrderURI}/${defaultVersion}/order/${id}`);
  }

  getOrderById(id: string): Observable<OrderViewModel> {
    return this.httpClient.get<OrderViewModel>(`${this.config.procurementOrderURI}/${defaultVersion}/order/${id}`);
  }

  getOrderSummaries(pageNumber = 1, pageSize = 100, projectId = ''): Observable<Paginated<OrderSummary>> {
    const queryParams: string[] = [];
    queryParams.push(`pageNumber=${pageNumber}`);
    queryParams.push(`pageSize=${pageSize}`);
    queryParams.push(`projectId=${projectId}`);

    const url = `${this.config.procurementOrderURI}/v2/orders/summaries?${queryParams.join('&')}`;
    return this.httpClient.get<Paginated<OrderSummary>>(url);
  }

  getOrderLinesByOrderId(orderId: string): Observable<OrderLineViewModel[]> {
    return this.httpClient.get<OrderLineViewModel[]>(
      `${this.config.procurementOrderURI}/${defaultVersion}/orderline/getorderlinesbyorderid/${orderId}`
    );
  }

  saveOrder(order: OrderViewModel, orderLines: OrderLineViewModel[]): Observable<boolean> {
    const saveOrderRequest = {
      order,
      orderLines,
    } as SaveOrderRequest;
    return this.httpClient.post<boolean>(`${this.config.procurementOrderURI}/${defaultVersion}/order/saveorder`, saveOrderRequest);
  }

  sendOrder(order: OrderViewModel, orderLines: OrderLineViewModel[], emailRequest: OrderEmailRequestModel) {
    const sendOrderRequest = {
      order,
      orderLines,
      emailRequest
    } as SendOrderRequest;
    return this.httpClient.post<boolean>(`${this.config.procurementOrderURI}/${defaultVersion}/order/sendorder`, sendOrderRequest);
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
    return this.httpClient.post<number>(`${this.config.procurementOrderURI}/${defaultVersion}/orderline/calculatetotalprice`, request);
  }
}
