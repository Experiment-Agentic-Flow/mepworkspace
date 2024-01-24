import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  CreateOrderResponse,
  OrderSummaryResponse,
  SendOrderRequest,
  OrderResponse,
  OrderLineResponse,
  UpdateOrderRequest,
  UpdateOrderLinesRequest,
  UpdateOrderLineView,
  BatchResponse,
  ProcurementPage,
  Paginated
} from '@hcworkspace/sxui/orders/model';
import { OrdersDataAccessConfig } from '../config/orders-data-access.config';
import { environment } from "../../../../../../../apps/sxui/src/environments/environment";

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

  getOrderSummaries(pageNumber = 1, pageSize = 100, projectId = ''): Observable<ProcurementPage<OrderSummaryResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString(), ProjectId: projectId };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.procurementOrderURI}/${secondVersion}/orders/summaries?${searchParams.toString()}`;
    return this.httpClient.get<ProcurementPage<OrderSummaryResponse>>(url);
  }

  getOrderLinesByOrderId(orderId: string, pageNumber = 1, pageSize = 100): Observable<Paginated<OrderLineResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString(), OrderId: orderId, };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.procurementOrderURI}/${secondVersion}/orderLines?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<OrderLineResponse>>(url);
  }

  deleteOrder(id: string) {
    const url = `${this.config.procurementOrderURI}/${secondVersion}/orders/${id}`;

    return this.httpClient.delete(url, { observe: 'response' });
  }

  deleteOrderLine(orderLine: string) {
    const url = `${this.config.procurementOrderURI}/${secondVersion}/orderLines/${orderLine}`;

    return this.httpClient.delete(url, { observe: 'response' });
  }

  updateOrder(orderResponse: OrderResponse) {
    const updateOrderRequest = {
      status: orderResponse.status.value,
      isEmailToSupplier: orderResponse.isEmailToSupplier,
      contactEmails: orderResponse.contactEmails,
      requiredByDate: orderResponse.requiredByDate,
      shipping: this.allPropertiesAreNull(orderResponse.delivery) ? null : orderResponse.delivery,
      billing: this.allPropertiesAreNull(orderResponse.billing) ? null : orderResponse.billing,
      internalNotes: orderResponse.internalNotes,
      erpSync: {
        status: orderResponse.erpSync.status,
        syncDateTime: (!orderResponse.erpSync.status?.value) ? null : orderResponse.erpSync.syncDateTime,
        //NOTE: without the condition from syncDateTime property the save is not working but in the future we will remove this
        erpJobCode: orderResponse.erpSync.erpJobCode,
        glCode: orderResponse.erpSync.glCode,
        vendorCode: orderResponse.erpSync.vendorCode
      },
      phaseType: orderResponse.phaseType,
      supplierId: orderResponse.supplierId,
      supplierName: orderResponse.supplierName,
      isDigital: orderResponse.isDigital
    } as UpdateOrderRequest;

    const url = `${this.config.procurementOrderURI}/${secondVersion}/orders/${orderResponse.id}`;

    return this.httpClient.put(url, updateOrderRequest, { observe: 'response' });
  }

  updateOrderLine(orderId: string, orderLineResponse: Paginated<OrderLineResponse>): Observable<BatchResponse> {
    const items = this.mapOrderLines(orderLineResponse.items);
    const updateOrderLineRequest = {
      orderId: orderId,
      items: items
    } as UpdateOrderLinesRequest;

    const url = `${this.config.procurementOrderURI}/${secondVersion}/orderLines`;

    return this.httpClient.put<BatchResponse>(url, updateOrderLineRequest);
  }

  sendOrder(order: OrderResponse, orderLines: OrderLineResponse[], emailRequest: OrderEmailRequestModel) {
    const sendOrderRequest: SendOrderRequest = {
      projectId: order.projectId,
      projectName: order.projectName,
      bomId: order.bomId,
      bomName: order.bomName,
      items: orderLines,
      erpSync: order.erpSync,
      applicationName: environment.applicationId,
      phaseType: order.phaseType,
      isDigital: order.isDigital,
      emailRequest
    };
    return this.httpClient.post<boolean>(`${this.config.procurementOrderURI}/v2/orders/${order.id}?action=Send`, sendOrderRequest);
  }

  calculateOrderLineTotalPrice(unitPrice: number, uom: number, newQuantity: number): Observable<number> {
    const request = {
      unitPrice: unitPrice,
      uom: uom,
      quantity: newQuantity,
    };
    return this.httpClient.post<number>(`${this.config.procurementOrderURI}/${defaultVersion}/orderline/calculatetotalprice`, request);
  }

  private mapOrderLines(orderLines: OrderLineResponse[]): UpdateOrderLineView[] {
    let updateOrderLine: UpdateOrderLineView[] = [];

    orderLines.forEach((item) => {
      let orderLine: UpdateOrderLineView = {
        orderLineId: item.id,
        quantity: item.requestPricing.quantity,
        costCode: item.costCode,
        resolution: item.resolution
      }

      updateOrderLine.push(orderLine);
    });

    return updateOrderLine;
  }

  private allPropertiesAreNull(obj: any): boolean {
    return Object.values(obj).every((val) => val === null || val === "" || val === undefined);
  }
}
