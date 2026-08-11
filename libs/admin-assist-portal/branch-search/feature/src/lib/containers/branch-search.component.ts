import { Component, OnInit, ViewChild, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  SearchDistributorBranches,
  SortDirectionEnum,
  TextFilterReferences,
  ToastMessageConfig,
  UserRoleTypeEnum,
} from '@hcworkspace/admin-assist-portal/app';
import { TextFilterSourceEnum } from '../enums/text-filter-source.enum';
import { SortByPropertyEnum } from '../enums/sort-by-property.enum';
import { StateService } from '../application-services/state.service';
import { TypeEnum } from '../enums/type.enum';
import { HierarchyLevelEnum } from '../enums/hierarchy-level.enum';
import { BranchSearchGridComponent } from '../components/branch-search-grid/branch-search-grid.component';
import { Router } from '@angular/router';
import { take } from 'rxjs';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { InfoModal, UserRoleTypeDisplayPipe, StatusEnum } from '@hcworkspace/admin-assist-portal/shared/model';

@Component({
  selector: 'mep-branch-search',
  templateUrl: './branch-search.component.html',
  styleUrl: './branch-search.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BranchSearchComponent implements OnInit {
  @ViewChild('branchSearchGrid') branchSearchGrid: BranchSearchGridComponent;

  previousUrl: string | undefined;
  searchFormGroup: FormGroup;
  branchTypes = Object.values(HierarchyLevelEnum);
  statuses = Object.values(StatusEnum);
  requiredRole: string;

  get distributorControl() {
    return this.searchFormGroup?.get('distributor');
  }

  get addressControl() {
    return this.searchFormGroup?.get('address');
  }

  get phoneControl() {
    return this.searchFormGroup?.get('phone');
  }

  get branchTypeControl() {
    return this.searchFormGroup?.get('branchType');
  }

  get statusControl() {
    return this.searchFormGroup?.get('status');
  }

  get userNameControl() {
    return this.searchFormGroup?.get('userName');
  }

  get emailControl() {
    return this.searchFormGroup?.get('email');
  }

  constructor(
    private formBuilder: FormBuilder,
    private stateService: StateService,
    private router: Router,
    private sharedApiService: SharedApiService,
    private translocoService: TranslocoService,
    private userRoleTypeDisplayPipe: UserRoleTypeDisplayPipe
  ) {
    this.previousUrl = this.router.currentNavigation()?.previousNavigation?.finalUrl?.toString();
  }

  ngOnInit() {
    this.requiredRole = this.userRoleTypeDisplayPipe.transform(UserRoleTypeEnum.InternalCompanyDeveloper);
    this.setupForm();

    if (this.previousUrl) {
      this.stateService.resetSearchRequestCache();
      this.stateService.resetSearchResultsCache();
    } else {
      this.populateForm();
    }

    window.addEventListener('load', () => this.checkAccess());
  }

  checkAccess() {
    const isNotInternalDeveloper = JSON.parse(localStorage.getItem('isNotInternalDeveloper')!);
    if (isNotInternalDeveloper) {
      localStorage.removeItem('isNotInternalDeveloper');

      let infoModal = new InfoModal();
      infoModal = {
        ...infoModal,
        title: this.translocoService.translate('branchSearch.accessDeniedModal.title'),
        subtitle: this.translocoService.translate('branchSearch.accessDeniedModal.message', {
          role: this.requiredRole,
        }),
        primaryBtnText: this.translocoService.translate('branchSearch.accessDeniedModal.closeBtn'),
        secondaryBtnText: undefined,
        useEvents: false,
      } as InfoModal;

      this.sharedApiService.showModal(infoModal);
    }
  }

  setupForm() {
    this.searchFormGroup = this.formBuilder.group({
      distributor: [null, Validators.maxLength(100)],
      address: [null, Validators.maxLength(100)],
      phone: [null, Validators.maxLength(100)],
      branchType: [],
      status: [],
      userName: [null, Validators.maxLength(100)],
      email: [null, Validators.maxLength(100)],
    });
  }

  populateForm() {
    this.stateService.companySearchRequest$.pipe(take(1)).subscribe((request) => {
      if (request) {
        this.setControlValue('distributor', TextFilterSourceEnum.CompanyFields, request.textFilterReferences);
        this.setControlValue('address', TextFilterSourceEnum.AddressFields, request.textFilterReferences);
        this.setControlValue('phone', TextFilterSourceEnum.PhoneFields, request.textFilterReferences);
        this.setControlValue('userName', TextFilterSourceEnum.UserNameFields, request.textFilterReferences);
        this.setControlValue('email', TextFilterSourceEnum.UserEmailAddress, request.textFilterReferences);

        this.branchTypeControl?.setValue(request.companyHierarchyLevel);
        this.statusControl?.setValue(request.companyStatus);
      }
    });
  }

  onSearchClick() {
    if (this.searchFormGroup.valid) {
      this.branchSearchGrid.isLoading = true;

      let request = {
        pagination: {
          pageNumber: 1,
          pageSize: 25,
        },
        sortBy: {
          property: SortByPropertyEnum.CompanyName,
          direction: SortDirectionEnum.Asc,
        },
        companyType: TypeEnum.Distributor,
        companyStatus: this.statusControl?.value,
        companyHierarchyLevel: this.branchTypeControl?.value,
        textFilterReferences: this.setTextFilterReferences(),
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
    this.stateService.resetSearchRequestCache();
  }

  private setTextFilterReferences() {
    let textFilterReferences = new Array<TextFilterReferences>();

    const filterableFields = [
      { control: this.distributorControl, source: TextFilterSourceEnum.CompanyFields },
      { control: this.addressControl, source: TextFilterSourceEnum.AddressFields },
      { control: this.phoneControl, source: TextFilterSourceEnum.PhoneFields },
      { control: this.userNameControl, source: TextFilterSourceEnum.UserNameFields },
      { control: this.emailControl, source: TextFilterSourceEnum.UserEmailAddress },
    ];

    filterableFields.forEach((item) => {
      const value = item.control.value;

      if (value) {
        textFilterReferences.push({ source: item.source, identifier: value });
      }
    });

    return textFilterReferences;
  }

  private setControlValue(controlName: string, source: string, textFilterReferences: Array<TextFilterReferences>) {
    const control = this.searchFormGroup.get(controlName);

    textFilterReferences.forEach((reference) => {
      if (reference.source === source) {
        control?.setValue(reference.identifier);
      }
    });
  }
}
