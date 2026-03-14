import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  Contractor,
  RelationshipStatusEnum,
  UpdateRelationshipDetailsRequest,
} from '@hcworkspace/sxui/manage-contractors/model';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { Subject } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-contractor-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      (click)="onCellClick(cell?.data)"
      class="status-wrapper"
    >
      <ng-select
        id="relationshipStatus"
        [appendTo]="'body'"
        [searchable]="false"
        [clearable]="false"
        [ngModelOptions]="{ standalone: true }"
        [(ngModel)]="cell.data.status"
        (change)="updateRelationshipStatus(cell.data)"
        [ngClass]="{
          rejected: cell.data.status === 'Rejected',
          approved: cell.data.status === 'Approved',
          pending: cell.data.status === 'ContractorRequested',
        }"
        [attr.data-test-field]="'relationshipStatus'"
      >
        @for (status of statusList | keyvalue; track status) {
          <ng-option id="selectedRelationshipStatus" [value]="status.value">{{ status.key }} </ng-option>
        }
      </ng-select>
    </div>
  `,
})
export class ContractorStatusCellTemplateComponent implements OnInit, OnDestroy {
  statusList = RelationshipStatusEnum;
  private readonly unsubscribe$ = new Subject<void>();
  initialStatus: RelationshipStatusEnum;
  contractorData: Contractor;

  constructor(
    private manageContractorsFacade: ManageContractorsFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  ngOnInit() {
    this.manageContractorsFacade.isUpdatedRelationshipDetailsFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.toastService.error(
          this.translocoService.translate('distributorManagement.updateRelationshipFailure'),
          null,
          2000
        );

        this.contractorData.status = JSON.parse(JSON.stringify(this.initialStatus));
      });

    this.manageContractorsFacade.isUpdatedRelationshipDetailsSuccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.toastService.success(
          this.translocoService.translate('distributorManagement.updateRelationshipSuccess'),
          null,
          2000
        );
      });
  }

  onCellClick(contractor: Contractor): void {
    this.contractorData = contractor;
    this.initialStatus = JSON.parse(JSON.stringify(contractor.status));
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  updateRelationshipStatus(contractor: Contractor): void {
    const action: UpdateRelationshipDetailsRequest = {
      op: 'add',
      path: '/Status',
      value: contractor.status,
    };

    this.manageContractorsFacade.updateRelationshipDetails(contractor.relationshipId, [action]);
  }
}
