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

import { Component, OnInit, HostBinding, OnDestroy, ViewEncapsulation } from '@angular/core';
import { Subscription } from 'rxjs';
import { CustomerRole } from '../models/customer-role';
import { CustomerService } from '../services/customer.service';
import { StateService } from '../services/state.service';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements OnInit, OnDestroy {
  @HostBinding('class') class = 'modus-content-rows';

  public subscriptions: Subscription[] = [];
  public showDefaultReports = false;
  public showManufacturerReports = false;
  public customerRole: any;

  constructor(public stateService: StateService, public customerService: CustomerService) { }

  async ngOnInit(){
    this.customerRole = this.customerService.getCustomerRoleFromString(this.stateService.effectiveRole);
    if(([CustomerRole.manufacturer, CustomerRole.contractor].includes(this.customerRole)) && this.stateService.currentUser.customerIsPremium) {
      this.showManufacturerReports = true;
    }
    else {
      this.showDefaultReports = true;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
}
