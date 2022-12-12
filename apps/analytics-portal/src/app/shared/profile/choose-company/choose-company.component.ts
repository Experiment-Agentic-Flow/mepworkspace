import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { forkJoin, Subscription } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CustomerRole } from '../../../../../src/app/models/customer-role';
import { CustomerViewModel } from '../../../../../src/app/models/customer-view-model';
import { ReportViewModel } from '../../../../../src/app/models/report-view-model';
import { UserViewModel } from '../../../../../src/app/models/user-view-model';
import { CustomerService } from '../../../../../src/app/services/customer.service';
import { ErrorService } from '../../../../../src/app/services/error.service';
import { ReportsService } from '../../../../../src/app/services/reports.service';
import { StateService } from '../../../../../src/app/services/state.service';
import { ChooseCompanyViewModel } from '../../../../../src/app/models/choose-company-view-model';
import { CustomerModel } from '../../../models/customer-model';
import { StorageService } from '../../../services/storage.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-choose-company',
  templateUrl: './choose-company.component.html',
  styleUrls: ['./choose-company.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ChooseCompanyComponent implements OnInit, OnDestroy {
  @Output() closeEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() saveEvent: EventEmitter<any> = new EventEmitter<any>();

  public formGroup: FormGroup;
  public isLoadingRole = false;
  public isLoadingParent = false;
  public isLoadingChild = false;
  public reports: ReportViewModel[];
  public viewModel: ChooseCompanyViewModel;
  public user: UserViewModel;
  public parentCustomer: CustomerViewModel;
  public selectedNameWithCount = '';

  public chooseCompanyViewModel: ChooseCompanyViewModel;
  public childCustomers: CustomerViewModel[] = [];
  public contractorList: CustomerViewModel[] = [];
  public distributorList: CustomerViewModel[] = [];
  public internalList: CustomerViewModel[] = [];
  public manufacturerList: CustomerViewModel[] = [];
  public parentCustomers: CustomerViewModel[] = [];
  public subscriptions: Subscription[] = [];

  constructor(public reportsService: ReportsService,
    public customerService: CustomerService,
    public stateService: StateService,
    public storageService: StorageService,
    public errorService: ErrorService,
    private router: Router) {
  }

  public get isUserExternal(): boolean {
    return this.user?.customerRole.toLowerCase() !== CustomerRole.internal.toLowerCase();
  }

  public get isLoading(): boolean {
    return this.isLoadingChild || this.isLoadingParent || this.isLoadingRole;
  }

  ngOnInit(): void {
    this.chooseCompanyViewModel = {
      roleFriendlyName: this.customerService.getCustomerRoleFromString(this.stateService.effectiveRole),
      parentCustomerId: this.stateService.effectiveParentCustomer.id,
      childCustomerId: this.stateService.effectiveChildCustomer.id
    } as ChooseCompanyViewModel;

    this.formGroup = new FormGroup({
      roleFriendlyName: new FormControl(this.chooseCompanyViewModel.roleFriendlyName, [Validators.required]),
      parentCustomerId: new FormControl(this.chooseCompanyViewModel.parentCustomerId, [Validators.required]),
      childCustomerId: new FormControl(this.chooseCompanyViewModel.childCustomerId, [Validators.required]),
    });

    if (!this.isUserExternal) {
      this.initFormInternal();
    }
    else{
      this.initFormExternal();
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  public initFormInternal(): void {
    this.isLoadingRole = true;
    this.isLoadingChild = true;
    this.isLoadingParent = true;

    this.internalList = [{
      id: +this.user.customerId,
      name: 'TRIMBLE INTERNAL',
      nameWithCount: 'TRIMBLE INTERNAL (0)',
      role: CustomerRole.internal,
      count: 0
    }] as CustomerViewModel[];

    const contractorsObservable = this.customerService.getAllCustomersByRole(CustomerRole.contractor);
    const distributorsObservable = this.customerService.getAllCustomersByRole(CustomerRole.distributor);
    const manufacturersObservable = this.customerService.getAllCustomersByRole(CustomerRole.manufacturer);
    //const reportsObservable = this.reportsService.getAllReports(CustomerRole.internal, this.user.customerIsPremium);

    const joinObservable = forkJoin([contractorsObservable, distributorsObservable, manufacturersObservable/*, reportsObservable*/])
      .pipe(catchError(ErrorService.handleHttpErrorResponse));

    this.subscriptions.push(
      joinObservable.subscribe(result => {
        this.initInternalUser(result[0], result[1], result[2]/*, result[3]*/);
      },
        async () => {
          this.errorService.navigateToErrorPage('An error was encountered while loading Customers');
        })
    );
  }

  public initInternalUser(contractorList: CustomerViewModel[], distributorList: CustomerViewModel[],
    manufacturerList: CustomerViewModel[]/*, reportsList: ReportViewModel[]*/): void {
    this.contractorList = contractorList;
    this.distributorList = distributorList;
    this.manufacturerList = manufacturerList;
    //this.reports = reportsList;

    this.sortCustomerList(this.contractorList);
    this.sortCustomerList(this.distributorList);
    this.sortCustomerList(this.manufacturerList);

    this.childCustomers.forEach(x => {
      x.nameWithCount = this.getNameWithCount(x, false);
    });

    this.contractorList.forEach(x => {
      x.nameWithCount = this.getNameWithCount(x);
    });

    this.distributorList.forEach(x => {
      x.nameWithCount = this.getNameWithCount(x);
    });

    this.manufacturerList.forEach(x => {
      x.nameWithCount = this.getNameWithCount(x);
    });

    this.handleRoleChange();

    this.parentCustomer = this.getCustomerForId(this.chooseCompanyViewModel.parentCustomerId, this.parentCustomers);
    this.parentCustomer.nameWithCount = this.getNameWithCount(this.parentCustomer);
    this.selectedNameWithCount = this.parentCustomer.nameWithCount;

    this.handleParentChange(this.parentCustomer);

    this.isLoadingParent = false;
    this.isLoadingRole = false;
  }

  public initFormExternal(): void {
    const childObservable = this.customerService.getAllChildrenForCustomer(this.stateService.effectiveParentCustomer.id);

    this.subscriptions.push(
      childObservable.subscribe(result => {
        this.initUser(result);
      },
        async () => {
          this.errorService.navigateToErrorPage('An error was encountered while fetching the report list');
        })
    );

  }

  public initUser(
    /*reports: ReportViewModel[], */childCustomers: CustomerViewModel[]) {
    const model = {
      roleFriendlyName: this.stateService.effectiveRole,
      parentCustomerId: +this.stateService.effectiveParentCustomer,
      childCustomerId: +this.stateService.effectiveChildCustomer,
    } as ChooseCompanyViewModel;
    this.user = this.stateService.currentUser;

    this.viewModel = model;
    //this.reports = reports;
    this.childCustomers = childCustomers;
    this.sortCustomerList(this.childCustomers);

    this.formGroup = new FormGroup({
      roleFriendlyName: new FormControl(this.viewModel.roleFriendlyName, [Validators.required]),
      parentCustomerId: new FormControl(this.viewModel.parentCustomerId, [Validators.required]),
      childCustomerId: new FormControl(this.viewModel.childCustomerId, [Validators.required]),
    });

    this.parentCustomer = this.getCustomerForId(this.viewModel.parentCustomerId, this.childCustomers) ||
      new CustomerViewModel();

    this.parentCustomers.push(this.parentCustomer);

    this.parentCustomers.forEach(x => {
      x.nameWithCount = this.getNameWithCount(x, false);
    });

    this.childCustomers.forEach(x => {
      x.nameWithCount = this.getNameWithCount(x, false);
    });
  }

  public getCustomerForId(customerId: number, customerArray: CustomerViewModel[]): CustomerViewModel {
    const filtered = customerArray.filter(s => s.id === customerId);
    return filtered.length > 0 ? filtered[0] : new CustomerViewModel();
  }

  public handleRoleChange(): void {
    const selectedRole = this.formGroup.value.roleFriendlyName;
    this.selectedNameWithCount = '';

    switch (selectedRole) {
      case CustomerRole.contractor:
        this.parentCustomers = this.contractorList;
        break;

      case CustomerRole.distributor:
        this.parentCustomers = this.distributorList;
        break;

      case CustomerRole.internal:
        this.parentCustomers = this.internalList;
        break;

      case CustomerRole.manufacturer:
        this.parentCustomers = this.manufacturerList;
        break;
    }

    if (this.parentCustomers.length === 1) {
      this.handleParentChange(this.parentCustomers[0]);
      this.selectedNameWithCount = this.parentCustomer.nameWithCount;
    }
    else {
      this.parentCustomer = new CustomerViewModel();
      this.childCustomers = [];
      this.updateValidState();
    }
  }

  public handleParentChange(parent: CustomerViewModel): void {
    this.parentCustomer = parent;
    this.isLoadingChild = true;

    this.formGroup.patchValue({
      parentCustomerId: parent.id,
    });

    this.childCustomers = [];
    this.updateValidState();

    this.subscriptions.push(
      this.customerService.getAllChildrenForCustomer(parent.id)
        .subscribe((children: CustomerViewModel[]) => {
          this.setChildCustomers(children);
        })
    );
  }

  public sortCustomerList(list: CustomerViewModel[]): void {
    list.sort((a, b) =>
      a.name > b.name ? 1 : b.name > a.name ? -1 : 0
    );
  }

  public getNameWithCount(customerViewModel: CustomerViewModel, includeCount: boolean = true): string {
    if (!includeCount) {
      return customerViewModel.name;
    }

    return customerViewModel.count ?
      `${customerViewModel.name} (${customerViewModel.count})` :
      `${customerViewModel.name} (0)`;
  }

  public clearParent() {
    this.handleRoleChange();
  }

  public setChildCustomers(children: CustomerViewModel[]) {
    this.childCustomers = [...children];
    this.sortCustomerList(this.childCustomers);
    this.childCustomers.forEach(x => {
      x.nameWithCount = this.getNameWithCount(x);
    });

    const isChildCompanyIdInChildCustomers =
      this.childCustomers.filter(c => c.id === this.viewModel.childCustomerId).length > 0;

    if (this.childCustomers.length > 0 && !isChildCompanyIdInChildCustomers) {
      this.formGroup.patchValue({
        childCustomerId: this.childCustomers[0].id
      });
    }

    this.isLoadingChild = false;
  }

  public isDirty(): boolean {
    return this.stateService.isDirty(this.viewModel, this.formGroup.value);
  }

  public isValid(): boolean {
    return (this.formGroup.valid && this.parentCustomer.id !== null)
    || this.formGroup.value.roleFriendlyName === CustomerRole.internal;
  }

  public updateValidState(): void {
    for (const key in this.formGroup.controls) {
      if (key) {
        this.formGroup.controls[key].updateValueAndValidity();
      }
    }
  }

  public changeCustomer(roleFriendlyName: string, parentCustomerId: number, childCustomerId: number) {
    const newParentCustomer = {
      id: parentCustomerId,
      name: this.parentCustomer.name,
      role: roleFriendlyName as CustomerRole
    } as CustomerModel;
    const childView = this.getCustomerForId(childCustomerId, this.childCustomers);
    const newChildCustomer = {
      id: childCustomerId,
      name: childView.name,
      role: roleFriendlyName as CustomerRole
    } as CustomerModel;

    this.stateService.setEffectiveChildCustomer(newChildCustomer);
    const role = this.customerService.getCustomerRoleFromString(roleFriendlyName);

    if (!this.isUserExternal) {
      this.stateService.setEffectiveRole(role);
      if (roleFriendlyName.toLowerCase() === CustomerRole.internal.toLowerCase()) {
        this.stateService.setEffectiveParentCustomer(null);
        this.stateService.setEffectiveChildCustomer(null);
      }
      else {
        this.stateService.setEffectiveParentCustomer(newParentCustomer);
        this.stateService.setEffectiveChildCustomer(newChildCustomer);
      }

      // Apply persistent options to session storage
      this.storageService.setReportRoleChoice(this.stateService.effectiveRole);
      this.storageService.setParentCustomer(this.stateService.effectiveParentCustomer.id.toString(),
       this.stateService.effectiveParentCustomer.name);
    }
    this.storageService.setChildCustomer(this.stateService.effectiveChildCustomer.id.toString(),
    this.stateService.effectiveChildCustomer.name);
  };

  public close(): void {
    this.closeEvent.emit();
  }

  public save(): void {
    this.changeCustomer(this.formGroup.value.roleFriendlyName,
      this.formGroup.value.parentCustomerId,
      this.formGroup.value.childCustomerId);
    const currentLocation = this.router.url;
    this.router.navigateByUrl('/dummy', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentLocation]);
    });
    this.closeEvent.emit();
  }
}
