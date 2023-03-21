import { Component, OnInit, OnDestroy, Output, EventEmitter, ViewChild } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import mockData from './../../assets/json/mockdata.json';
import { Price, Branch, Contractor, ContractorStatusEnum, EditPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';

@Component({
  selector: 'mep-sxui-edit-relationship',
  templateUrl: './edit-relationship.component.html',
  styleUrls: ['./edit-relationship.component.scss'],
})
export class EditRelationshipComponent implements OnInit, OnDestroy {
  relationShipData: Contractor;
  statusList = ContractorStatusEnum;
  set editRelationShipForm(value: FormGroup) {
    this._editRelationShipForm = value;
  }
  get editRelationShipForm(): FormGroup {
    return this._editRelationShipForm;
  }
  private _editRelationShipForm: FormGroup;
  branchesList: Branch[] = mockData.branchesListMockData;
  priceColumnsList: Price[] = mockData.priceColumnsListMockData;

  private readonly unsubscribe$ = new Subject<void>();
  isEditPopupVisible$: Observable<boolean>;
  @Output() editRelationShipFormStatus = new EventEmitter();

  public get companyBranchName() {
    return this.editRelationShipForm?.get('companyBranchName');
  }

  public get priceColumn() {
    return this.editRelationShipForm?.get('priceColumn');
  }

  public get accountNumber() {
    return this.editRelationShipForm?.get('accountNumber');
  }

  public get directPricing() {
    return this.editRelationShipForm?.get('directPricing');
  }

  public get ordering() {
    return this.editRelationShipForm?.get('ordering');
  }

  public get submitDisabled() {
    return this.editRelationShipForm.invalid;
  }
  constructor(private manageContractorsFacade: ManageContractorsFacade, private formBuilder: FormBuilder) {
    this.isEditPopupVisible$ = this.manageContractorsFacade.isEditPopupVisible$;
  }

  ngOnInit(): void {
    this.editRelationShipForm = this.formBuilder.group({
      companyBranchName: new FormControl(null, [Validators.required, Validators.maxLength(50)]),
      priceColumn: new FormControl(null, [Validators.required]),
      accountNumber: new FormControl({ value: '', disabled: true }),
      directPricing: new FormControl(false),
      ordering: new FormControl(false)
    });
    this.manageContractorsFacade.editRelationShipData$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((res: Contractor) => {
        this.relationShipData = res;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  getStatusColor(status: string) {
    switch (status) {
      case ContractorStatusEnum.Approved:
        return 'approved';

      case ContractorStatusEnum.Pending:
        return 'pending';

      case ContractorStatusEnum.NeedPriceFile:
        return 'pricefile';

      case ContractorStatusEnum.Rejected:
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

  getStatusOrValue(branchList: Branch[], status: boolean) {
    if (branchList && branchList.length === 1) {
      if (status) {
        return true;
      } else {
        this.editRelationShipForm.controls['companyBranchName']?.setValue(branchList[0].id);
        return branchList[0].id;
      }
    }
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
    if (this.editRelationShipForm.controls.directPricing.value || this.editRelationShipForm.controls.ordering.value) {
      this.editRelationShipForm.get('accountNumber')?.addValidators([Validators.required]);
      this.editRelationShipForm.get('accountNumber')?.enable();
    } else {
      this.editRelationShipForm.get('accountNumber')?.clearValidators();
      this.editRelationShipForm.get('accountNumber')?.disable();
    }
  }
}
