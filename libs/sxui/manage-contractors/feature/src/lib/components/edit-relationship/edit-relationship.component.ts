import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { combineLatest, Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import {
  Contractor,
  DistributorResponse,
  EditPopupRequest,
  RelationshipStatusEnum,
  UpdateRelationshipDetailsRequest,
} from '@hcworkspace/sxui/manage-contractors/model';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-sxui-edit-relationship',
  templateUrl: './edit-relationship.component.html',
  styleUrls: ['./edit-relationship.component.scss'],
  standalone: false,
})
export class EditRelationshipComponent implements OnInit, OnDestroy {
  relationshipData: Contractor;
  statusList = RelationshipStatusEnum;
  editRelationshipForm: FormGroup;
  branchesList: DistributorResponse[];
  priceColumnsList: string[];
  formOriginalValues: any;
  updatedFormData: UpdateRelationshipDetailsRequest[] = [];
  showSpinner = true;
  updatedRowData = {};

  private readonly unsubscribe$ = new Subject<void>();
  isEditPopupVisible$: Observable<boolean>;
  @Output() editRelationshipFormStatus = new EventEmitter();

  get statusControl() {
    return this.editRelationshipForm?.get('status');
  }

  get branchControl() {
    return this.editRelationshipForm?.get('branch');
  }

  get priceColumn() {
    return this.editRelationshipForm?.get('priceColumn');
  }

  get accountNumber() {
    return this.editRelationshipForm?.get('accountNumber');
  }

  get directPricing() {
    return this.editRelationshipForm?.get('pricingEnabled');
  }

  get ordering() {
    return this.editRelationshipForm?.get('orderingEnabled');
  }

  get submitDisabled() {
    return this.editRelationshipForm?.invalid || this.editRelationshipForm?.pristine || this.isFormEqual;
  }

  get relationshipBranch(): DistributorResponse {
    return this.branchesList?.find((branch) => branch.branchName === this.relationshipData?.branch);
  }

  get isFormEqual(): boolean {
    return JSON.stringify(this.formOriginalValues) === JSON.stringify(this.editRelationshipForm?.getRawValue());
  }

  constructor(
    private manageContractorsFacade: ManageContractorsFacade,
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {
    this.isEditPopupVisible$ = this.manageContractorsFacade.isEditPopupVisible$;
  }

  ngOnInit(): void {
    combineLatest([
      this.manageContractorsFacade.editRelationshipData$,
      this.manageContractorsFacade.getDistributorBranches$,
      this.manageContractorsFacade.getPriceColumns$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([relationshipData, branchesData, priceColumns]) => {
        this.relationshipData = JSON.parse(JSON.stringify(relationshipData));
        this.branchesList = branchesData?.items;
        this.priceColumnsList = priceColumns?.items;

        if (priceColumns) {
          this.showSpinner = false;
        }

        this.setEditRelationshipForm();
        this.handleFormChange();
      });

    this.manageContractorsFacade.isUpdatedRelationshipDetailsSuccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.showSpinner = false;
        this.toastService.success(
          this.translocoService.translate('manageContractors.editPopupDialog.updateRelationsDetailsSuccess'),
          null,
          1200
        );
        this.onEditPopUpClose();

        this.editRelationshipFormStatus.emit({
          updatedData: this.updatedRowData,
          relationshipId: this.relationshipData?.relationshipId,
        });
      });

    this.manageContractorsFacade.isUpdatedRelationshipDetailsFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.showSpinner = false;
        this.toastService.error(
          this.translocoService.translate('manageContractors.editPopupDialog.updateRelationsDetailsFailure'),
          null,
          1200
        );
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();

    this.manageContractorsFacade.clearEditRelationshipPriceColumnData();
  }

  setEditRelationshipForm() {
    this.editRelationshipForm = this.formBuilder.group({
      status: new FormControl(this.relationshipData?.status),
      branch: new FormControl(this.relationshipBranch?.id, [Validators.required, Validators.maxLength(50)]),
      priceColumn: new FormControl(
        {
          value: this.relationshipData?.priceColumn,
          disabled: this.relationshipData?.pricingEnabled,
        },
        [Validators.required]
      ),
      accountNumber: new FormControl(this.relationshipData?.accountNumber, [Validators.maxLength(128)]),
      pricingEnabled: new FormControl(this.relationshipData?.pricingEnabled),
      orderingEnabled: new FormControl(this.relationshipData?.orderingEnabled),
    });

    this.getAccountNumberStatus();
  }

  handleFormChange(): void {
    this.editRelationshipForm.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((formChanges) => {
      this.updatedFormData = [];
      this.updatedRowData = {};

      for (const key in formChanges) {
        if (formChanges.hasOwnProperty(key) && this.isControlStatusDirty(key)) {
          const updateRequest = {
            op: 'add',
            path: this.getPathName(key),
            value: String(formChanges[key]),
          };

          this.updatedFormData.push(updateRequest);
          this.updatedRowData = { ...this.updatedRowData, [key]: formChanges[key] };
        }
      }
    });
  }

  getPathName(controlName: string): string {
    switch (controlName) {
      case 'branch':
        return `/distributor/id`;
      case 'priceColumn':
      case 'accountNumber':
      case 'pricingEnabled':
      case 'orderingEnabled':
        return `/details/${this.toTitleCase(controlName)}`;
      default:
        return `/${this.toTitleCase(controlName)}`;
    }
  }

  getStatusColor(status: string) {
    switch (status) {
      case RelationshipStatusEnum.Approved:
        return 'approved';

      case RelationshipStatusEnum.Pending:
        return 'pending';

      case RelationshipStatusEnum.Rejected:
        return 'rejected';
    }
  }

  onEditPopUpClose() {
    const editPopupRequest: EditPopupRequest = {
      flag: false,
      data: null,
    };
    this.manageContractorsFacade.closeEditPopUp(editPopupRequest);
  }

  onDirectPricingCheck(value: boolean) {
    if (value) {
      this.editRelationshipForm.get('priceColumn')?.disable();
      this.editRelationshipForm.get('priceColumn')?.clearValidators();
    } else {
      this.editRelationshipForm.get('priceColumn')?.enable();
      this.editRelationshipForm.get('priceColumn')?.addValidators([Validators.required]);
    }
    this.getAccountNumberStatus();
  }

  onOrderingCheck() {
    this.getAccountNumberStatus();
  }

  getAccountNumberStatus() {
    if (this.directPricing.value || this.ordering.value) {
      this.editRelationshipForm.get('accountNumber')?.addValidators([Validators.required]);
      this.editRelationshipForm.get('accountNumber')?.enable();
    } else {
      this.editRelationshipForm.get('accountNumber')?.clearValidators();
      this.editRelationshipForm.get('accountNumber')?.disable();
    }
  }

  toTitleCase(str: string) {
    return str.replace(/(?:^|\s)\w/g, (match) => match.toUpperCase());
  }

  onFormSubmit(): void {
    this.showSpinner = true;

    this.manageContractorsFacade.updateRelationshipDetails(this.relationshipData.relationshipId, this.updatedFormData);
  }

  isControlStatusDirty(controlName: string): boolean {
    return this.editRelationshipForm.get(controlName).dirty;
  }
}
