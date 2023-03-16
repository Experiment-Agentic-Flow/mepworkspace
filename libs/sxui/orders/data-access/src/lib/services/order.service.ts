import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  OrderLineViewModel,
  CreateOrderResponse,
  OrderSummary,
  OrderViewModel,
  Paginated,
  SaveOrderRequest,
  SendOrderRequest,
  OrderResponse
} from '@hcworkspace/sxui/orders/model';
import { OrdersDataAccessConfig } from '../config/orders-data-access.config';

const defaultVersion = "v1";
const secondVersion = "v2";

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  constructor(private httpClient: HttpClient, private config: OrdersDataAccessConfig) {}

  createOrders(createOrdersRequest: CreateOrdersRequest): Observable<CreateOrderResponse> {
    return this.httpClient.post<CreateOrderResponse>(`${this.config.procurementOrderURI}/${secondVersion}/orders`, createOrdersRequest);
  }

  getOrderById(id: string): Observable<OrderResponse> {
    return this.httpClient.get<OrderResponse>(`${this.config.procurementOrderURI}/${secondVersion}/orders/${id}`);
  }

  getOrderSummaries(pageNumber = 1, pageSize = 100, projectId = ''): Observable<Paginated<OrderSummary>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString(), ProjectId: projectId };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.procurementOrderURI}/${secondVersion}/orders/summaries?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<OrderSummary>>(url);
  }

  getOrderLinesByOrderId(orderId: string): Observable<OrderLineViewModel[]> {
    return this.httpClient.get<OrderLineViewModel[]>(
      `${this.config.procurementOrderURI}/${defaultVersion}/orderline/getorderlinesbyorderid/${orderId}`
    );
  }

  deleteOrder(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.config.procurementOrderURI}/${defaultVersion}/order/${id}`);
  }

  saveOrder(orderResponse: OrderResponse, orderLines: OrderLineViewModel[]): Observable<boolean> {
    let order = this.mapOrderToOldDto(orderResponse);

    const saveOrderRequest = {
      order,
      orderLines,
    } as SaveOrderRequest;
    return this.httpClient.post<boolean>(`${this.config.procurementOrderURI}/${defaultVersion}/order/saveorder`, saveOrderRequest);
  }

  sendOrder(orderResponse: OrderResponse, orderLines: OrderLineViewModel[], emailRequest: OrderEmailRequestModel) {
    let order = this.mapOrderToOldDto(orderResponse);

    const sendOrderRequest = {
      order,
      orderLines,
      emailRequest
    } as SendOrderRequest;
    return this.httpClient.post<boolean>(`${this.config.procurementOrderURI}/${defaultVersion}/order/sendorder`, sendOrderRequest);
  }

  calculateOrderLineTotalPrice(unitPrice: number, uom: number, newQuantity: number): Observable<number> {
    const request = {
      unitPrice: unitPrice,
      uom: uom,
      quantity: newQuantity,
    };
    return this.httpClient.post<number>(`${this.config.procurementOrderURI}/${defaultVersion}/orderline/calculatetotalprice`, request);
  }

  private mapOrderToOldDto(order: OrderResponse): OrderViewModel {
    return {
      id: order.id,
      accountNo: order.accountNumber,
      billingAddress: order.billing.address1,
      bomName: order.bomName,
      contactEmails: order.contactEmails,
      hasSynced: order.erpSync.status !== null ? true : false,
      internalNotes: order.internalNotes,
      isDigital: order.isDigital,
      isEmailToSupplier: order.isEmailToSupplier,
      projectName: order.projectName,
      projectId: order.projectId,
      purchaseOrderNo: order.number,
      requiredByDate: order.requiredByDate,
      shippingAddress: order.delivery.address1,
      status: order.status.value,
      supplierName: order.supplierName,
      syncDateTime: order.erpSync.syncDateTime,
      totalOrderCost: order.totalCost,
      totalOrderQuantity: order.totalQuantity,
      erpJobCode: order.erpSync.erpJobCode,
      glCode: order.erpSync.glCode,
      vendorCode: order.erpSync.vendorCode
    }
  }
}
