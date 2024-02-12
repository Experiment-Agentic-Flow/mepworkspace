import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';

import * as OrdersActions from './orders.actions';
import * as OrdersSelectors from './orders.selectors';

import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  ResolutionEnum,
  ProjectInfo,
  OrderResponse,
  OrderLineResponse} from '@hcworkspace/sxui/orders/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxuiProjectsActions } from '@hcworkspace/sxui/procurement-projects/data-access';

@Injectable()
export class OrdersFacade {
  orderIds$ = this.store.select(OrdersSelectors.getOrderIds);
  order$ = this.store.select(OrdersSelectors.getOrder);
  orderSummaries$ = this.store.select(OrdersSelectors.getOrderSummaries);
  orderLines$ = this.store.select(OrdersSelectors.getOrderLines);
  activeOrderLines$ = this.store.select(OrdersSelectors.getActiveOrderLines);
  ordersBreadcrumbs$ = this.store.select(OrdersSelectors.getOrdersBreadcrumbs);
  projectInfo$ = this.store.select(OrdersSelectors.getProjectInfo);

  isLoadOrderSuccess$ = this.actions$.pipe(ofType(OrdersActions.loadOrderSuccess));
  isCreateOrdersSuccess$ = this.actions$.pipe(ofType(OrdersActions.createOrdersSuccess));
  isCreateOrdersFailure$ = this.actions$.pipe(ofType(OrdersActions.createOrdersFailure));
  isSyncOrderSuccess$ = this.actions$.pipe(ofType(OrdersActions.syncOrderSuccess));
  isSyncOrderFailure$ = this.actions$.pipe(ofType(OrdersActions.syncOrderFailure));
  isDeleteOrderSuccess$ = this.actions$.pipe(ofType(OrdersActions.deleteOrderSuccess));
  isDeleteOrderFailure$ = this.actions$.pipe(ofType(OrdersActions.deleteOrderFailure));
  isDeleteOrderLineSuccess$ = this.actions$.pipe(ofType(OrdersActions.deleteOrderLineSuccess));
  isDeleteOrderLineFailure$ = this.actions$.pipe(ofType(OrdersActions.deleteOrderLineFailure));
  isSaveOrderSuccess$ = this.actions$.pipe(ofType(OrdersActions.saveOrderSuccess));
  isSendOrderSuccess$ = this.actions$.pipe(ofType(OrdersActions.sendOrderSuccess));
  isSaveOrderFailure$ = this.actions$.pipe(ofType(OrdersActions.saveOrderFailure));
  isSendOrderFailure$ = this.actions$.pipe(ofType(OrdersActions.sendOrderFailure));
  isLoadOrder$ = this.actions$.pipe(ofType(OrdersActions.loadOrder));
  isRecalculateOrderLineFailure$ = this.actions$.pipe(ofType(OrdersActions.orderLineRecalculateFailure));
  isUpdatedBomLineSuccess$ = this.actions$.pipe(ofType(SxuiProjectsActions.updateBomLineSuccess));
  isUpdatedBomLineFailure$ = this.actions$.pipe(ofType(SxuiProjectsActions.updateBomLineFailure));
  constructor(private store: Store, private actions$: Actions) {}

  createOrders(createOrdersRequest: CreateOrdersRequest) {
    this.store.dispatch(OrdersActions.createOrders({ createOrdersRequest }));
  }

  syncOrder(order: OrderResponse, orderLines: OrderLineResponse[]) {
    this.store.dispatch(OrdersActions.syncOrder({ order, orderLines }));
  }

  deleteOrder(id: string) {
    this.store.dispatch(OrdersActions.deleteOrder({ id }));
  }

  deleteOrderLine(orderLineId: string) {
    this.store.dispatch(OrdersActions.deleteOrderLine({ orderLineId }));
  }

  orderSelected(id: string) {
    this.store.dispatch(OrdersActions.orderSelected({ id }));
  }

  saveOrder() {
    this.store.dispatch(OrdersActions.saveOrder());
  }

  sendOrder(emailRequest: OrderEmailRequestModel) {
    this.store.dispatch(OrdersActions.sendOrder({emailRequest}));
  }

  refreshStatus() {
    this.store.dispatch(OrdersActions.refreshStatus());
  }

  orderLineQuantityUpdated(lineId: string, newQuantity: number) {
    this.store.dispatch(OrdersActions.orderLineQuantityUpdated({ lineId, newQuantity }));
  }

  setOrderLinesResolution(linesIds: string[], resolution: ResolutionEnum) {
    this.store.dispatch(OrdersActions.setOrderLinesResolution({ linesIds, resolution }));
  }

  setOrderLineResolution(lineId: string, resolution: ResolutionEnum) {
    this.store.dispatch(OrdersActions.setOrderLineResolution({ lineId, resolution }));
  }

  setOrdersBreadcrumbs(ordersBreadcrumbs: Breadcrumb[]) {
    this.store.dispatch(OrdersActions.setOrdersBreadcrumbs({ ordersBreadcrumbs }));
  }

  addNewBreadcrumb(orderBreadcrumb: Breadcrumb) {
    this.store.dispatch(OrdersActions.addNewBreadcrumb({ orderBreadcrumb }));
  }

  ordersBreadcrumbsChanged(index: number) {
    this.store.dispatch(OrdersActions.ordersBreadcrumbsChanged({ index }));
  }

  loadOrderSummaries(projectId = '', pageNumber = 1, pageSize= 100) {
    this.store.dispatch(OrdersActions.loadOrderSummaries({ projectId, pageNumber, pageSize }));
  }

  refreshOrderSummaries() {
    this.store.dispatch(OrdersActions.refreshOrderSummaries());
  }

  loadOrdersByOrderIds(orderIds: string[]) {
    this.store.dispatch(OrdersActions.loadOrdersByOrderIds({ orderIds }));
  }

  confirmOrderSuccess() {
    this.store.dispatch(OrdersActions.confirmOrderSuccess());
  }

  orderDetailsChanged(order: OrderResponse) {
    this.store.dispatch(OrdersActions.orderDetailsChanged({ order }));
  }

  orderLinesDetailsChanged(orderLines: OrderLineResponse[]) {
    this.store.dispatch(OrdersActions.orderLinesDetailsChanged({ orderLines: orderLines }));
  }

  loadProjectInfo(projectInfo: ProjectInfo) {
    this.store.dispatch(OrdersActions.loadProjectInfo(projectInfo));
  }
}
