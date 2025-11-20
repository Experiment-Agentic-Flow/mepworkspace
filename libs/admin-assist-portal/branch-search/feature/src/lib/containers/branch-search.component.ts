import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { 
  CompanySearchResults, 
  CompanySummary, 
  SearchDistributorBranches, 
  SortDirectionEnum, 
  TextFilterReferences 
} from '@hcworkspace/admin-assist-portal/app';
import { TextFilterSourceEnum } from '../enums/text-filter-source.enum';
import { SortByPropertyEnum } from '../enums/sort-by-property.enum';
import { StateService } from '../application-services/state.service';
import { filter } from 'rxjs';
import { TypeEnum } from '../enums/type.enum';
import { HierarchyLevelEnum } from '../enums/hierarchy-level.enum';
import { StatusEnum } from '../enums/status.enum';

@Component({
  selector: 'mep-branch-search',
  templateUrl: './branch-search.component.html',
  styleUrl: './branch-search.component.scss',
  standalone: false
})
export class BranchSearchComponent implements OnInit {
  searchFormGroup: FormGroup;
  showToast: boolean = false;
  branchTypes = Object.values(HierarchyLevelEnum);
  statuses = Object.values(StatusEnum);

  get distributorControl() {
    return this.searchFormGroup?.get("distributor");
  }

  get addressControl() {
    return this.searchFormGroup?.get("address");
  }

  get phoneControl() {
    return this.searchFormGroup?.get("phone");
  }

  get branchTypeControl() {
    return this.searchFormGroup?.get("branchType");
  }

  get statusControl() {
    return this.searchFormGroup?.get("status");
  }

  get userNameControl() {
    return this.searchFormGroup?.get("userName");
  }

  get emailControl() {
    return this.searchFormGroup?.get("email");
  }

  constructor(private formBuilder: FormBuilder, private stateService: StateService) {}

  ngOnInit() { 
    this.setupForm();
  }

  setupForm() {
    this.searchFormGroup = this.formBuilder.group({
      distributor: [null, Validators.maxLength(100)],
      address: [null, Validators.maxLength(100)],
      phone: [null, Validators.maxLength(100)],
      branchType: [],
      status: [],
      userName: [null, Validators.maxLength(100)],
      email: [null, Validators.maxLength(100)]
    });
  }

  onSearchClick() {
    if(this.searchFormGroup.valid) {
      let request = {
        pagination: { 
          pageNumber: 1, 
          pageSize: 10 
        }, //set a default pagination because the grid doesn`t exist
        sortBy: { 
          property: SortByPropertyEnum.CompanyName, 
          direction: SortDirectionEnum.Asc 
        }, //set a default sorting because the grid doesn`t exist
        companyType: TypeEnum.Distributor,
        companyStatus: this.statusControl?.value,
        companyHierarchyLevel:this.branchTypeControl?.value,
        textFilterReferences: this.setTextFilterReferences()
      } as SearchDistributorBranches;

      this.stateService.searchDistributorBranches(request);

      this.stateService.isSearchDistributorBranchesFailure$.subscribe((_) => {
        this.showToast = true;
      });

      this.stateService.companySearchResults$.pipe(
        filter((searchResults): searchResults is CompanySearchResults<CompanySummary> => !!searchResults)
      ).subscribe((searchResults) => {});
    }
  }

  onResetClick() {
    this.searchFormGroup.reset();
  }

  private setTextFilterReferences() {
    let textFilterReferences = new Array<TextFilterReferences>();

    switch (true) {
      case !!this.distributorControl.value:
        textFilterReferences.push({ source: TextFilterSourceEnum.CompanyFields, identifier: this.distributorControl.value });
        break;

      case !!this.addressControl.value:
        textFilterReferences.push({ source: TextFilterSourceEnum.AddressFields, identifier: this.addressControl.value });
        break;

      case !!this.phoneControl.value:
        textFilterReferences.push({ source: TextFilterSourceEnum.PhoneFields, identifier: this.phoneControl.value });
        break;

      case !!this.userNameControl.value:
        textFilterReferences.push({ source: TextFilterSourceEnum.UserNameFields, identifier: this.userNameControl.value });
        break;

      case !!this.emailControl.value:
        textFilterReferences.push({ source: TextFilterSourceEnum.UserEmailAddress, identifier: this.emailControl.value });
        break;
    }

    return textFilterReferences;
  }
}