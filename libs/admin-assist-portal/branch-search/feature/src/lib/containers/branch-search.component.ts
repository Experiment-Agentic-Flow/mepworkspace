import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  SearchDistributorBranches, 
  SortDirectionEnum, 
  TextFilterReferences, 
  ToastMessageConfig
} from '@hcworkspace/admin-assist-portal/app';
import { TextFilterSourceEnum } from '../enums/text-filter-source.enum';
import { SortByPropertyEnum } from '../enums/sort-by-property.enum';
import { StateService } from '../application-services/state.service';
import { filter } from 'rxjs';
import { TypeEnum } from '../enums/type.enum';
import { HierarchyLevelEnum } from '../enums/hierarchy-level.enum';
import { StatusEnum } from '../enums/status.enum';
import { BranchSearchGridComponent } from '../components/branch-search-grid.component';

@Component({
  selector: 'mep-branch-search',
  templateUrl: './branch-search.component.html',
  styleUrl: './branch-search.component.scss',
  standalone: false
})
export class BranchSearchComponent implements OnInit {
  @ViewChild('branchSearchGrid') branchSearchGrid: BranchSearchGridComponent;
  
  searchFormGroup: FormGroup;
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
    this.stateService.resetSearchResultsCache();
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
      this.branchSearchGrid.isLoading = true;
      
      let request = {
        pagination: { 
          pageNumber: 1, 
          pageSize: 25 
        },
        sortBy: { 
          property: SortByPropertyEnum.CompanyName, 
          direction: SortDirectionEnum.Asc 
        },
        companyType: TypeEnum.Distributor,
        companyStatus: this.statusControl?.value,
        companyHierarchyLevel:this.branchTypeControl?.value,
        textFilterReferences: this.setTextFilterReferences()
      } as SearchDistributorBranches;

      this.stateService.searchDistributorBranches(request);

      this.stateService.isSearchDistributorBranchesFailure$.subscribe((_) => {
        this.branchSearchGrid.isLoading = false;
        this.stateService.showToastMessage(new ToastMessageConfig('Search failed to return results.', 'error'));
      });
    }
  }

  onResetClick() {
    this.searchFormGroup.reset();
  }
  
  private setTextFilterReferences() {
    let textFilterReferences = new Array<TextFilterReferences>();

    const filterableFields  = [
      { control: this.distributorControl, source: TextFilterSourceEnum.CompanyFields },
      { control: this.addressControl, source: TextFilterSourceEnum.AddressFields },
      { control: this.phoneControl, source: TextFilterSourceEnum.PhoneFields },
      { control: this.userNameControl, source: TextFilterSourceEnum.UserNameFields },
      { control: this.emailControl, source: TextFilterSourceEnum.UserEmailAddress },
    ];

    filterableFields.forEach(item => {
      const value = item.control.value;
      
      if (value) {
        textFilterReferences.push({ source: item.source, identifier: value });
      }
    });

    return textFilterReferences;
  }
}