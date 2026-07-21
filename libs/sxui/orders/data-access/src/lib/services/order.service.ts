import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  CalculateTotalPriceResponse,
  CreateOrdersRequest,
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
  Paginated,
} from '@hcworkspace/sxui/orders/model';
import { PROCUREMENT_ORDER_BASE_URI } from '@hcworkspace/sxui/orders/tokens';

const defaultVersion = 'v1';
const secondVersion = 'v2';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  constructor(
    @Inject(PROCUREMENT_ORDER_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  createOrders(createOrdersRequest: CreateOrdersRequest): Observable<CreateOrderResponse> {
    return this.httpClient.post<CreateOrderResponse>(`${this.baseUri}/${secondVersion}/orders`, createOrdersRequest);
  }

  getOrderById(id: string): Observable<OrderResponse> {
    return this.httpClient.get<OrderResponse>(`${this.baseUri}/${secondVersion}/orders/${id}`);
  }

  getOrderSummaries(projectId = '', pageNumber = 1, pageSize = 100): Observable<ProcurementPage<OrderSummaryResponse>> {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };

    if (projectId) {
      paramsObj.ProjectId = projectId;
    }

    const searchParams = new URLSearchParams(paramsObj);
    const url = `${this.baseUri}/${secondVersion}/orders/summaries?${searchParams.toString()}`;

    return this.httpClient.get<ProcurementPage<OrderSummaryResponse>>(url);
  }

  getOrderLinesByOrderId(orderId: string, pageNumber = 1, pageSize = 100): Observable<Paginated<OrderLineResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString(), OrderId: orderId };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.baseUri}/${secondVersion}/orderLines?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<OrderLineResponse>>(url);
  }

  deleteOrder(id: string) {
    const url = `${this.baseUri}/${secondVersion}/orders/${id}`;

    return this.httpClient.delete(url, { observe: 'response' });
  }

  deleteOrderLine(orderLine: string) {
    const url = `${this.baseUri}/${secondVersion}/orderLines/${orderLine}`;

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
      deliveryMethod: orderResponse.deliveryMethod,
      internalNotes: orderResponse.internalNotes,
      erpSync: {
        status: orderResponse.erpSync.status,
        syncDateTime: !orderResponse.erpSync.status?.value ? null : orderResponse.erpSync.syncDateTime,
        //NOTE: without the condition from syncDateTime property the save is not working but in the future we will remove this
        erpJobCode: orderResponse.erpSync.erpJobCode,
        glCode: orderResponse.erpSync.glCode,
        vendorCode: orderResponse.erpSync.vendorCode,
      },
      phaseType: orderResponse.phaseType,
      supplierId: orderResponse.supplierId,
      supplierName: orderResponse.supplierName,
      isDigital: orderResponse.isDigital,
    } as UpdateOrderRequest;

    const url = `${this.baseUri}/${secondVersion}/orders/${orderResponse.id}`;

    return this.httpClient.put(url, updateOrderRequest, { observe: 'response' });
  }

  updateOrderLine(orderId: string, orderLineResponse: Paginated<OrderLineResponse>): Observable<BatchResponse> {
    const items = this.mapOrderLines(orderLineResponse.items);
    const updateOrderLineRequest = {
      orderId: orderId,
      items: items,
    } as UpdateOrderLinesRequest;

    const url = `${this.baseUri}/${secondVersion}/orderLines`;

    return this.httpClient.put<BatchResponse>(url, updateOrderLineRequest);
  }

  sendOrder(order: OrderResponse, contractorName: string) {
    const sendOrderRequest: SendOrderRequest = {
      isDigital: order.isDigital,
      contractorName,
    };
    return this.httpClient.post<boolean>(
      `${this.baseUri}/${secondVersion}/orders/${order.id}?action=Send`,
      sendOrderRequest
    );
  }

  calculateOrderLineTotalPrice(
    unitPrice: number,
    uomQuantity: number,
    newQuantity: number
  ): Observable<CalculateTotalPriceResponse> {
    const request = {
      unitPrice: unitPrice,
      uomQuantity: uomQuantity,
      quantity: newQuantity,
    };
    return this.httpClient.post<CalculateTotalPriceResponse>(
      `${this.baseUri}/${secondVersion}/functions/calculatetotalprice`,
      request
    );
  }

  private mapOrderLines(orderLines: OrderLineResponse[]): UpdateOrderLineView[] {
    let updateOrderLine: UpdateOrderLineView[] = [];

    orderLines.forEach((item) => {
      let orderLine: UpdateOrderLineView = {
        orderLineId: item.id,
        quantity: item.requestPricing.quantity,
        costCode: item.costCode,
        resolution: item.resolution,
      };

      updateOrderLine.push(orderLine);
    });

    return updateOrderLine;
  }

  private allPropertiesAreNull(obj: any): boolean {
    return Object.values(obj).every((val) => val === null || val === '' || val === undefined);
  }
}
