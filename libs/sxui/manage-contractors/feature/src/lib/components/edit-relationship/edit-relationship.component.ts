import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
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
  categoryList = ['Pricing', 'Ordering'];
  editRelationShipForm: FormGroup;
  branchesList: Branch[] = mockData.branchesListMockData;
  priceColumnsList: Price[] = mockData.priceColumnsListMockData;

  private readonly unsubscribe$ = new Subject<void>();
  isEditPopupVisible$: Observable<boolean>;
  @Output() editRelationShipFormStatus = new EventEmitter();

  constructor(private manageContractorsFacade: ManageContractorsFacade, private formBuilder: FormBuilder) {
    this.isEditPopupVisible$ = this.manageContractorsFacade.isEditPopupVisible$;
  }

  ngOnInit(): void {
    this.editRelationShipForm = this.formBuilder.group({
      companyBranchName: new FormControl(null, [Validators.required, Validators.maxLength(50)]),
      categoryType: new FormControl(null, [Validators.required]),
      priceColumn: new FormControl(null, [Validators.required]),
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

  onCategoryChange(type: string) {
    if (type === 'Pricing') {
      this.editRelationShipForm.addControl(
        'accountNumber',
        this.formBuilder.control('', [Validators.required, Validators.maxLength(50)])
      );
    } else {
      this.editRelationShipForm.removeControl('accountNumber');
    }
  }

  getStatusOrValue(branchList: Branch[], status: boolean) {
    if (branchList && branchList.length === 1) {
      if (status) {
        return true;
      } else {
        return branchList[0].id;
      }
    }
  }
}
