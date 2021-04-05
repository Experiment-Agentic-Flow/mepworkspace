import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PurchaseOrdersConfig } from '../config/purchase-orders.config';
import { PurchaseOrder } from '@hcworkspace/data-models/contract-management-models';

@Injectable({
  providedIn: 'root',
})
export class PurchaseOrdersService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(@Inject(PurchaseOrdersConfig) private env: PurchaseOrdersConfig, private httpClient: HttpClient) {}

  deletePurchaseOrder(purchaseOrdersId: string) {
    return this.httpClient.delete(`${this.env.purchaseOrdersURI}/${purchaseOrdersId}`, this.headers);
  }

  getPurchaseOrders(): Observable<PurchaseOrder[]> {
    return this.httpClient.get<PurchaseOrder[]>(this.env.purchaseOrdersURI, this.headers);
  }

  savePurchaseOrder(purchaseOrder: PurchaseOrder): Observable<PurchaseOrder> {
    return this.httpClient.put<PurchaseOrder>(this.env.purchaseOrdersURI, purchaseOrder, this.headers);
  }
}
