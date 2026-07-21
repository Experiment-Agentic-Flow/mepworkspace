import { Injectable } from '@angular/core';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

@Injectable({
  providedIn: 'root',
})
export class QuotesOrdersService {
  constructor(private ordersFacade: OrdersFacade) {}

  async loadQuotesAndOrders(projectId = '', pageNumber = 1, pageSize = 100) {
    this.ordersFacade.refreshOrderSummaries();

    const response = await this.loadQuotesAndOrdersPerPage(projectId, pageNumber, pageSize);

    for (let index = 2; index <= response.totalPages; index++) {
      await this.loadQuotesAndOrdersPerPage(projectId, index, pageSize);
    }
  }

  async loadQuotesAndOrdersPerPage(
    projectId: string,
    pageNumber: number,
    pageSize: number
  ): Promise<{ totalPages: number }> {
    return new Promise((resolve) => {
      this.ordersFacade.loadOrderSummaries(projectId, pageNumber, pageSize);
      this.ordersFacade.orderSummaries$.subscribe((response) => {
        if (response && response.totalPages) {
          resolve({ totalPages: response.totalPages });
        }
      });
    });
  }
}
