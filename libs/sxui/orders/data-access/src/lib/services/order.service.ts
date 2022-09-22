
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  CreateOrdersRequest,
  MantaEmailRequestModel,
  OrderLineViewModel,
  OrderViewModel,
  SaveOrderRequest,
  SendOrderRequest,
  SyncOrderRequest,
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

  syncOrder(syncOrderRequest: SyncOrderRequest): Observable<string> {
    return this.httpClient.post<string>(`${this.config.contractorIntegrationURI}/purchaseOrders`, syncOrderRequest);
  }

  deleteOrder(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.config.procurementOrderURI}/order/${id}`);
  }

  getOrderById(id: string): Observable<OrderViewModel> {
    return this.httpClient.get<OrderViewModel>(`${this.config.procurementOrderURI}/order/${id}`);
  }

  getOrders(projectId = ''): Observable<OrderViewModel[]> {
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

  sendOrder(order: OrderViewModel, orderLines: OrderLineViewModel[], emailRequest: MantaEmailRequestModel) {
    const sendOrderRequest = {
      order,
      orderLines,
      emailRequest
    } as SendOrderRequest;
    return this.httpClient.post<boolean>(`${this.config.procurementOrderURI}/order/sendorder`, sendOrderRequest);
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
