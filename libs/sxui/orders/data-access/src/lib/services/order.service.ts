import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  OrderLineViewModel,
  CreateOrderResponse,
  OrderSummaryResponse,
  OrderViewModel,
  Paginated,
  SaveOrderRequest,
  SendOrderRequest,
  OrderResponse,
  OrderLineResponse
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

  getOrderSummaries(pageNumber = 1, pageSize = 100, projectId = ''): Observable<Paginated<OrderSummaryResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString(), ProjectId: projectId };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.procurementOrderURI}/${secondVersion}/orders/summaries?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<OrderSummaryResponse>>(url);
  }

  getOrderLinesByOrderId(orderId: string, pageNumber = 1, pageSize = 100): Observable<Paginated<OrderLineResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString(), OrderId: orderId, };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.procurementOrderURI}/${secondVersion}/orderLines?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<OrderLineResponse>>(url);
  }

  deleteOrder(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.config.procurementOrderURI}/${defaultVersion}/order/${id}`);
  }

  deleteOrderLine(orderLine: string) {
    const url = `${this.config.procurementOrderURI}/${secondVersion}/orderLines/${orderLine}`;

    return this.httpClient.delete(url, { observe: 'response' });
  }

  saveOrder(orderResponse: OrderResponse, orderLineResponse: Paginated<OrderLineResponse>): Observable<boolean> {
    let order = this.mapOrderToOldDto(orderResponse);
    let orderLines = this.mapOrderLinesToOldDto(orderLineResponse);

    const saveOrderRequest = {
      order,
      orderLines,
    } as SaveOrderRequest;
    return this.httpClient.post<boolean>(`${this.config.procurementOrderURI}/${defaultVersion}/order/saveorder`, saveOrderRequest);
  }

  sendOrder(orderResponse: OrderResponse, orderLineResponse: Paginated<OrderLineResponse>, emailRequest: OrderEmailRequestModel) {
    let order = this.mapOrderToOldDto(orderResponse);
    let orderLines = this.mapOrderLinesToOldDto(orderLineResponse);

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

  //this function was added because we need to map the new dto returned by GET order and GET orderLines endpoints to the old dto which is still
  //used by the save and send endpoints. After these endpoints are updated to use the new dtos we can remove this function.
  private mapOrderToOldDto(order: OrderResponse): OrderViewModel {
    return {
      id: order.id,
      accountNo: order.accountNumber,
      billingAddress: order?.billing?.address1,
      bomName: order.bomName,
      contactEmails: order.contactEmails,
      hasSynced: order?.erpSync?.status?.value !== undefined ? true : false,
      internalNotes: order.internalNotes,
      isDigital: order.isDigital,
      isEmailToSupplier: order.isEmailToSupplier,
      projectName: order.projectName,
      projectId: order.projectId,
      purchaseOrderNo: order.number,
      requiredByDate: order.requiredByDate,
      shippingAddress: order?.delivery?.address1,
      status: order.status.value,
      supplierId: order.supplierId,
      supplierName: order.supplierName,
      syncDateTime: order?.erpSync?.syncDateTime ?? undefined,
      totalOrderCost: order.totalCost,
      totalOrderQuantity: order.totalQuantity,
      erpJobCode: order.erpSync.erpJobCode,
      glCode: order.erpSync.glCode,
      vendorCode: order?.erpSync?.vendorCode
    }
  }

  //this function was added because we need to map the new dto returned by GET order and GET orderLines endpoints to the old dto which is still
  //used by the save and send endpoints. After these endpoints are updated to use the new dtos we can remove this function.
  private mapOrderLinesToOldDto(orderLines: Paginated<OrderLineResponse>): OrderLineViewModel[] {
    let orderLinesView: OrderLineViewModel[] = [];

    orderLines.items.forEach((item) => {
      let orderLine: OrderLineViewModel = {
        id: item.id,
        bomLineId: item.bomLineId,
        catalogNumber: item.catalogNumber,
        componentId: item.componentId,
        description: item.componentName,
        currency: item.currency,
        manufacturer: item.manufacturerName,
        orderId: item.orderId,
        quantity: item.quantity,
        size: item.size,
        totalPrice: item.totalCost,
        unitPrice: item.unitPrice,
        uom: item.uomQuantity,
        isDeleted: item.isDeleted,
        costCode: item.costCode,
        supplierPrice: item.supplierPrice,
        supplierQuantity: item.supplierQuantity,
        resolution: item.resolution
      }

      orderLinesView.push(orderLine);
    });

    return orderLinesView;
  }
}
