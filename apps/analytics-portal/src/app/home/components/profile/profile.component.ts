/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { Component, EventEmitter, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UserViewModel } from '../../../../../src/app/models/user-view-model';
import { StateService } from '../../../../../src/app/services/state.service';
import { UserService } from '../../../../../src/app/services/user.service';
import { UserInformationWrapper } from '../../../../../src/app/models/user-information-wrapper';
import { UserInformationModel } from '../../../../../src/app/models/user-information-model';
import { ReportsService } from '../../../services/reports.service';
import { CustomerService } from '../../../services/customer.service';
import { ErrorService } from '../../../services/error.service';
import { ChooseCompanyViewModel } from '../../../reports/models/choose-company-view-model';
import { ReportViewModel } from '../../../models/report-view-model';
import { CustomerViewModel } from '../../../models/customer-view-model';
import { CustomerModel } from '../../../models/customer-model';
import { Subscription } from 'rxjs/internal/Subscription';
import { CustomerRole } from '../../../models/customer-role';
import { forkJoin } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { StorageService } from '../../../services/storage.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  encapsulation: ViewEncapsulation.None
})

export class ProfileComponent implements OnInit {
  @Output() closeEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() saveEvent: EventEmitter<any> = new EventEmitter<any>();

  public user = new UserViewModel();
  public parentCustomer: CustomerViewModel;
  public busyMessage = null;
  public profileForm: FormGroup;
  public customerForm: FormGroup;
  public isLoadingRole = false;
  public isLoadingParent = false;
  public isLoadingChild = false;
  public isSelectingCustomer = false;
  public reports: ReportViewModel[];
  public chooseCompanyViewModel: ChooseCompanyViewModel;
  public selectedNameWithCount = '';

  public childCustomers: CustomerViewModel[] = [];
  public contractorList: CustomerViewModel[] = [];
  public distributorList: CustomerViewModel[] = [];
  public internalList: CustomerViewModel[] = [];
  public manufacturerList: CustomerViewModel[] = [];
  public parentCustomers: CustomerViewModel[] = [];
  public subscriptions: Subscription[] = [];

  public currentParent: CustomerViewModel;
  public currentChild: CustomerViewModel;

  constructor(public reportsService: ReportsService,
    public customerService: CustomerService,
    public userService: UserService,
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
    this.user = this.stateService.currentUser;

    this.profileForm = new FormGroup({
      jobTitle: new FormControl(this.user.jobTitle),
      phoneNumber: new FormControl(this.user.phoneNumber),
      userTimezoneId: new FormControl(this.user.userTimezoneId)
    });

    this.chooseCompanyViewModel = {
      roleFriendlyName: this.customerService.getCustomerRoleFromString(this.stateService.effectiveRole),
      parentCustomerId: +this.stateService.effectiveParentCustomer,
      childCustomerId: +this.stateService.effectiveChildCustomer
    } as ChooseCompanyViewModel;

    this.customerForm = new FormGroup({
      roleFriendlyName: new FormControl(this.chooseCompanyViewModel.roleFriendlyName, [Validators.required]),
      parentCustomerId: new FormControl(this.chooseCompanyViewModel.parentCustomerId, [Validators.required]),
      childCustomerId: new FormControl(this.chooseCompanyViewModel.childCustomerId, [Validators.required]),
    });

    if (!this.isUserExternal) {
      this.initCustomerForm();
    }
  }

  public initCustomerForm(): void {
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
    const reportsObservable = this.reportsService.getAllReports(CustomerRole.internal, this.user.customerIsPremium);

    const joinObservable = forkJoin([contractorsObservable, distributorsObservable, manufacturersObservable, reportsObservable])
      .pipe(catchError(ErrorService.handleHttpErrorResponse));

    this.subscriptions.push(
      joinObservable.subscribe(result => {
        this.initInternalUser(result[0], result[1], result[2], result[3]);
      },
        async () => {
          this.errorService.navigateToErrorPage('An error was encountered while loading Customers');
        })
    );
  }

  public initInternalUser(contractorList: CustomerViewModel[], distributorList: CustomerViewModel[],
    manufacturerList: CustomerViewModel[], reportsList: ReportViewModel[]): void {
    this.contractorList = contractorList;
    this.distributorList = distributorList;
    this.manufacturerList = manufacturerList;
    this.reports = reportsList;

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

  public clearParent() {
    this.handleRoleChange();
  }

  public getCustomerForId(customerId: number, customerArray: CustomerViewModel[]): CustomerViewModel {
    const filtered = customerArray.filter(s => s.id === customerId);
    return filtered.length > 0 ? filtered[0] : new CustomerViewModel();
  }

  public getNameWithCount(customerViewModel: CustomerViewModel, includeCount: boolean = true): string {
    if (!includeCount) {
      return customerViewModel.name;
    }

    return customerViewModel.count ?
      `${customerViewModel.name} (${customerViewModel.count})` :
      `${customerViewModel.name} (0)`;
  }

  public handleRoleChange(): void {
    const selectedRole = this.customerForm.value.roleFriendlyName;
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

    this.customerForm.patchValue({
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

  public setChildCustomers(children: CustomerViewModel[]) {
    this.childCustomers = [...children];
    this.sortCustomerList(this.childCustomers);
    this.childCustomers.forEach(x => {
      x.nameWithCount = this.getNameWithCount(x);
    });

    const isChildCompanyIdInChildCustomers =
      this.childCustomers.filter(c => c.id === this.chooseCompanyViewModel.childCustomerId).length > 0;

    if (this.childCustomers.length > 0 && !isChildCompanyIdInChildCustomers) {
      this.customerForm.patchValue({
        childCustomerId: this.childCustomers[0].id
      });
    }

    this.isLoadingChild = false;
  }

  public sortCustomerList(list: CustomerViewModel[]): void {
    list.sort((a, b) =>
      a.name > b.name ? 1 : b.name > a.name ? -1 : 0
    );
  }

  public customerIsDirty(): boolean {
    return this.stateService.isDirty(this.chooseCompanyViewModel, this.customerForm.value);
  }

  public customerIsValid(): boolean {
    return (this.customerForm.valid && this.parentCustomer.id !== null)
      || this.customerForm.value.roleFriendlyName === CustomerRole.internal;
  }

  public updateValidState(): void {
    for (const key in this.customerForm.controls) {
      if (key) {
        this.customerForm.controls[key].updateValueAndValidity();
      }
    }
  }

  public changeCustomer(roleFriendlyName: string, parentCustomerId: number, childCustomerId: number) {
    const newParentCustomer = {
      id: parentCustomerId,
      name: 'test parent',
      role: roleFriendlyName as CustomerRole
    } as CustomerModel;
    const newChildCustomer = {
      id: childCustomerId,
      name: 'test child',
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
      this.storageService.setChildCustomer(this.stateService.effectiveChildCustomer.id.toString(),
        this.stateService.effectiveChildCustomer.name);
    }
  };

  public close(): void {
    this.closeEvent.emit();
  }

  public handleCustomerSelection(flag: boolean){
    this.isSelectingCustomer = flag;
    console.log(this.isSelectingCustomer);
  }

  public async profileSave() {
    const userObj = new UserInformationWrapper();
    userObj.data = [];
    userObj.data.push(new UserInformationModel(this.profileForm.value.jobTitle, this.profileForm.value.phoneNumber));
    this.user.jobTitle = this.profileForm.value.jobTitle;
    this.user.phoneNumber = this.profileForm.value.phoneNumber;
    this.busyMessage = 'Updating Profile';
    this.userService.updateUserInformation(userObj).subscribe(
      () => {
        this.user.jobTitle = this.profileForm.value.jobTitle;
        this.user.phoneNumber = this.profileForm.value.phoneNumber;
        this.closeEvent.emit();
      }
    );
  }

  public customerSave(): void {
    this.changeCustomer(this.customerForm.value.roleFriendlyName,
      this.customerForm.value.parentCustomerId,
      this.customerForm.value.childCustomerId);
    const currentLocation = this.router.url;
    this.router.navigateByUrl('/dummy', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentLocation]);
    });
    this.saveEvent.emit(this.customerForm.value);
    this.closeEvent.emit();
  }

  public isDirty(): boolean {
    return this.stateService.isDirty(this.user, this.profileForm.value);
  }
}
