import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { OrderResponse, OrderStatusEnum, PhaseTypeEnum } from "@hcworkspace/sxui/orders/model";
import { filter, take, takeUntil } from "rxjs/operators";
import { RelationshipResponse, RelationshipStatus } from "@hcworkspace/shared/content/distributor/management/model";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { ProcurementProjectResponse } from "@hcworkspace/sxui/procurement-projects/model";
import { StateService } from "@hcworkspace/sxui/orders/feature";
import { Subject } from "rxjs";
import { DatePipe } from "@angular/common";
import { TranslocoService } from "@ngneat/transloco";
import { OrderStatusService } from "../../services/order-status.service";
import { FormBuilder, FormGroup } from "@angular/forms";
import cloneDeep from 'lodash/cloneDeep';

@Component({
  selector: 'mep-sxui-order-details-card',
  templateUrl: './order-details-card.component.html',
  styleUrls: ['./order-details-card.component.scss'],
  providers: [DatePipe]
})
export class OrderDetailsCardComponent implements OnInit {

  order: OrderResponse = <OrderResponse>{};
  @Output() detailsChanged = new EventEmitter();
  relationships: RelationshipResponse[] = [];
  erpJobCode: string;
  vendorCode: string;
  deliveryDetailsVisible = true;
  private unsubscribe$ = new Subject<void>();
  isStatusDisabled: boolean = false; // todo
  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;
  orderStatusSelectColor: string;

  get statusControl() {
    return this.orderForm?.get('status');
  }

  constructor(private ordersFacade: OrdersFacade,
              private stateService: StateService,
              private datePipe: DatePipe,
              private translocoService: TranslocoService,
              private orderStatusService: OrderStatusService,
              private formBuilder: FormBuilder) {
  }

  ngOnInit() {
    this.setupOrderForm();
    this.handleOrderSubscription();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  private setupOrderForm() {
    this.orderForm = this.formBuilder.group({
      status: null,
    });

    this.orderForm.valueChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        if (!this.order.isDigital) {
          this.order.status.value = this.statusControl.value;
        }
        this.detailsChanged.emit(this.order);
      });
  }

  private handleOrderSubscription() {
    this.ordersFacade.order$
      .pipe(
        filter(order => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(order => {
        this.order = cloneDeep(order);
        this.checkOrderRequiredByDate(this.order);
        this.orderStatuses = this.orderStatusService.getOrderStatuses(this.order.isDigital);
        this.statusControl?.patchValue(this.order.status.value, {emitEvent: false});
        this.onStatusChanged();
        this.getErpJobCode(this.order);
        this.loadRelationships().then((relationships) => {
          this.relationships = relationships;
          if (this.order.phaseType === PhaseTypeEnum.Quote) {
            this.relationships = this.relationships.filter((relationship) => relationship.status === RelationshipStatus.Approved);
          }
          if (this.order.phaseType === PhaseTypeEnum.Order && !this.order.erpSync.vendorCode) {
            this.vendorCode = this.relationships.find((relationship) => relationship.distributor.id === this.order.supplierId)?.erpVendorCode;
          } else {
            this.vendorCode = this.order.erpSync.vendorCode;
          }
        });
      });
  }

  private getErpJobCode(order: OrderResponse) {
    let erpJobCode = order?.erpSync?.erpJobCode;

    if (erpJobCode) {
      this.erpJobCode = erpJobCode;
    } else {
      this.stateService.getProject(order.projectId);

      this.stateService.selectedProject$.pipe(
        filter((selectedProject) => selectedProject != null),
        takeUntil(this.unsubscribe$)
      ).subscribe((selectedProject) => {
        this.erpJobCode = (selectedProject as ProcurementProjectResponse)?.procurement?.erpJobCode;
      });
    }
  }

  async loadRelationships(): Promise<RelationshipResponse[]> {
    let relationships: RelationshipResponse[] = [];
    const response = await this.loadRelationshipsByPage();
    relationships = [...response.relationships];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadRelationshipsByPage(index);
      relationships = [...relationships, ...nextPageResponse.relationships];
    }

    return relationships;
  }

  async loadRelationshipsByPage(pageNumber = 1): Promise<{
    relationships: RelationshipResponse[],
    totalPages: number
  }> {
    return new Promise((resolve) => {
      this.stateService.loadRelationships(pageNumber, 100, '');

      this.stateService.relationships$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if (response && response.items && response.totalPages) {
          resolve({relationships: response.items, totalPages: response.totalPages});
        }
      });
    });
  }

  getValue(value: string | Date): string | Date {
    return value || '--';
  }

  getRequiredByDate(date: Date) {
    return this.datePipe.transform(date, this.translocoService.translate('orders.dateDisplayFormat'));
  }

  // the requiredByDate comes with a min value from the server
  // we don't want to display that, so we change the value to null
  private checkOrderRequiredByDate(order: OrderResponse) {
    if (order.requiredByDate != null) {
      let orderDate = new Date(this.order.requiredByDate).toISOString();
      let minDate = new Date('0001-01-01T00:00:00Z').toISOString();

      if (orderDate === minDate) {
        order.requiredByDate = null;
      }
    }
  }

  onStatusChanged() {
    this.orderStatusSelectColor = this.statusControl.value.toLowerCase();
  }

  getDropDownClassList() {
    return {
      'order-status-select-disabled': this.isStatusDisabled,
      'order-status-select': !this.isStatusDisabled,
      [`order-status-select-${this.orderStatusSelectColor}`]: true,
    }
  }
}
