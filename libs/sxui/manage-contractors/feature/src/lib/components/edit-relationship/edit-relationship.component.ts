import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { combineLatest, Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import mockData from './../../assets/json/mockdata.json';

import {
  Contractor,
  DistributorResponse,
  EditPopupRequest,
  Price,
  RelationshipStatusEnum,
  UpdateRelationshipDetailsRequest
} from '@hcworkspace/sxui/manage-contractors/model';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-sxui-edit-relationship',
  templateUrl: './edit-relationship.component.html',
  styleUrls: ['./edit-relationship.component.scss']
})
export class EditRelationshipComponent implements OnInit, OnDestroy {
  relationShipData: Contractor;
  statusList = RelationshipStatusEnum;
  editRelationShipForm: FormGroup;
  branchesList: DistributorResponse[];
  priceColumnsList: Price[] = mockData.priceColumnsListMockData;
  formOriginalValues: any;
  updatedFormData: UpdateRelationshipDetailsRequest[] = [];
  showSpinner = false;

  private readonly unsubscribe$ = new Subject<void>();
  isEditPopupVisible$: Observable<boolean>;
  @Output() editRelationShipFormStatus = new EventEmitter();

  get statusControl() {
    return this.editRelationShipForm?.get('status');
  }

  get companyBranchName() {
    return this.editRelationShipForm?.get('companyBranchName');
  }

  get priceColumn() {
    return this.editRelationShipForm?.get('priceColumn');
  }

  get accountNumber() {
    return this.editRelationShipForm?.get('accountNumber');
  }

  get directPricing() {
    return this.editRelationShipForm?.get('pricingEnabled');
  }

  get ordering() {
    return this.editRelationShipForm?.get('orderingEnabled');
  }

  get submitDisabled() {
    return this.editRelationShipForm.invalid || this.editRelationShipForm.pristine || this.isFormEqual;
  }

  get relationShipBranch(): DistributorResponse {
    return this.branchesList?.find((branch) => branch.branchName === this.relationShipData.branch);
  }

  get isFormEqual(): boolean {
    return JSON.stringify(this.formOriginalValues) === JSON.stringify(this.editRelationShipForm?.getRawValue());
  }

  constructor(private manageContractorsFacade: ManageContractorsFacade,
              private formBuilder: FormBuilder,
              private translocoService: TranslocoService,
              private toastService: MepToastService) {
    this.isEditPopupVisible$ = this.manageContractorsFacade.isEditPopupVisible$;
  }

  ngOnInit(): void {
    combineLatest([this.manageContractorsFacade.editRelationShipData$, this.manageContractorsFacade.getDistributorBranches$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([relationShipData, branchesData]) => {
        this.relationShipData = JSON.parse(JSON.stringify(relationShipData));
        this.branchesList = branchesData?.items;
        this.setEditRelationShipForm();
        this.handleFormChange();
      });

    this.manageContractorsFacade.isUpdatedRelationshipDetailsSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.toastService.success(
        this.translocoService.translate('manageContractors.editPopupDialog.updateRelationsDetailsSuccess'
        ),
        null,
        1200
      );
      this.onEditPopUpClose();
    });

    this.manageContractorsFacade.isUpdatedRelationshipDetailsFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.toastService.error(
        this.translocoService.translate('manageContractors.editPopupDialog.updateRelationsDetailsFailure'
        ),
        null,
        1200
      );
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  setEditRelationShipForm() {
    this.editRelationShipForm = this.formBuilder.group({
      status: new FormControl(this.relationShipData?.status),
      companyBranchName: new FormControl(this.relationShipBranch?.id, [Validators.required, Validators.maxLength(50)]),
      priceColumn: new FormControl({
        value: mockData.priceColumnsListMockData[2].id || '',
        disabled: this.relationShipData.pricingEnabled
      }, [Validators.required]),
      accountNumber: new FormControl({
        value: this.relationShipData?.accountNumber || '',
        disabled: !this.relationShipData.pricingEnabled || !this.relationShipData.orderingEnabled
      }),
      pricingEnabled: new FormControl(this.relationShipData.pricingEnabled),
      orderingEnabled: new FormControl(this.relationShipData.orderingEnabled)
    });

    this.getAccountNumberStatus();
  }

  handleFormChange(): void {
    this.editRelationShipForm.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((formChanges) => {
      this.updatedFormData = [];

      for (const key in formChanges) {
        if (formChanges.hasOwnProperty(key) && this.isControlStatusDirty(key)) {
          const updateRequest = {
            op: 'add',
            path: this.getPathName(key),
            value: String(formChanges[key])
          };

          this.updatedFormData.push(updateRequest);
        }
      }
    });
  }

  getPathName(controlName: string): string {
    switch (controlName) {
      case 'companyBranchName':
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
      data: null
    };
    this.manageContractorsFacade.closeEditPopUp(editPopupRequest);
  }

  onDirectPricingCheck(value: boolean) {
    if (value) {
      this.editRelationShipForm.get('priceColumn')?.disable();
      this.editRelationShipForm.get('priceColumn')?.clearValidators();
    } else {
      this.editRelationShipForm.get('priceColumn')?.enable();
      this.editRelationShipForm.get('priceColumn')?.addValidators([Validators.required]);
    }
    this.getAccountNumberStatus();
  }

  onOrderingCheck() {
    this.getAccountNumberStatus();
  }


  getAccountNumberStatus() {
    if (this.directPricing.value || this.ordering.value) {
      this.editRelationShipForm.get('accountNumber')?.addValidators([Validators.required]);
      this.editRelationShipForm.get('accountNumber')?.enable();
    } else {
      this.editRelationShipForm.get('accountNumber')?.clearValidators();
      this.editRelationShipForm.get('accountNumber')?.disable();
    }
  }

  toTitleCase(str: string) {
    return str.replace(/(?:^|\s)\w/g, match => match.toUpperCase());
  }

  onFormSubmit(): void {
    this.showSpinner = true;

    this.manageContractorsFacade.updateRelationshipDetails(this.relationShipData.relationShipId, this.updatedFormData);
  }

  isControlStatusDirty(controlName: string): boolean {
    return this.editRelationShipForm.get(controlName).dirty;
  }
}
