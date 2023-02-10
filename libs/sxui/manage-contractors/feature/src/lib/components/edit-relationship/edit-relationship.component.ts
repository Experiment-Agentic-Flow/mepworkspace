import { Component, OnInit, OnDestroy, Output, EventEmitter, ViewChild } from '@angular/core';
import { ContractorStatusEnum } from '../../../../../model/src/lib/models/contractor-status.enum';
import { Subject, Observable } from 'rxjs';
import { ManageContractorsFacade } from '../../../../../data-access/src/lib/+state/manage-contractors.facade';
import { takeUntil } from 'rxjs/operators';
import { ContractorList } from '../../../../../model/src/lib/models/contractors-list.model';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import mockData from './../../assets/json/mockdata.json';
import { EditPopupRequest } from '../../../../../model/src/lib/models/edit-popup-request.model';
import { SupplierBranchList } from '../../../../../model/src/lib/models/branch-list.model';
import { PriceList } from './../../../../../model/src/lib/models/price-list.model';

@Component({
  selector: 'mep-sxui-edit-relationship',
  templateUrl: './edit-relationship.component.html',
  styleUrls: ['./edit-relationship.component.scss']
})
export class EditRelationshipComponent implements OnInit, OnDestroy {
  relationShipData: ContractorList;
  statusList = ContractorStatusEnum;
  categoryList = [
    'Pricing',
    'Ordering'
  ];
  editRelationShipForm: FormGroup;
  branchesList: SupplierBranchList[] = mockData.branchesListMockData;
  priceColumnsList: PriceList[] = mockData.priceColumnsListMockData;

  private readonly unsubscribe$ = new Subject<void>();
  isEditPopupVisible$: Observable<boolean>;
  @Output() editRelationShipFormStatus = new EventEmitter();

  constructor(private manageContractorsFacade: ManageContractorsFacade, private formBuilder: FormBuilder,) {
    this.isEditPopupVisible$ = this.manageContractorsFacade.isEditPopupVisible$;
  };

  ngOnInit(): void {
    this.editRelationShipForm = this.formBuilder.group({
      companyBranchName: new FormControl('1', [Validators.required, Validators.maxLength(5)]),
      categoryType: new FormControl(null, [Validators.required]),
      priceColumn: new FormControl(null, [Validators.required]),
    });
    this.manageContractorsFacade.editRelationShipData$.pipe(takeUntil(this.unsubscribe$)).subscribe((res: ContractorList) => {
      this.relationShipData = res;
    });
  };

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

  onCategoryChange(type: string) {
    if (type === 'Pricing') {
      this.editRelationShipForm.addControl('accountNumber', this.formBuilder.control('', [Validators.required, Validators.maxLength(50)]));
    } else {
      this.editRelationShipForm.removeControl('accountNumber');
    }
  }

  getDisabledStatus(branchList: SupplierBranchList[]) {
    if (branchList && branchList.length == 1) {
      return true;
    }
  }

  getSelectedBranch(branchesList: SupplierBranchList[]) {
    if (branchesList && branchesList.length === 1) {
      return branchesList[0].id;
    }
  }
}
