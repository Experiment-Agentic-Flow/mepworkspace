import { CustomerFacade, Region, CompanySettings } from '@hcworkspace/persist';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxFormComponent} from 'devextreme-angular';
import { LogsFacade } from '@hcworkspace/logger';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit {
  @ViewChild(DxFormComponent, { static: true }) regionForm: DxFormComponent;
  regionModel = <any>{ region: '' };
  companySettings: CompanySettings = <any>{};
  regions: Array<Region | { text: string; disabled: boolean }> = [...Object.values(Region)];
  constructor(private customerFacade: CustomerFacade, private logsFacade: LogsFacade, private router: Router) {}

  ngOnInit() {}

  submitRegion(e) {
    e.preventDefault();
    if (this.regionForm.instance.validate().isValid) {
      this.companySettings.tenant = 'Tenant of current Customer';
      this.companySettings.luckinsIdentifier = 'Identifier from Luckins';
      this.companySettings.region = this.regionModel.region;

      this.customerFacade.addCustomerRegion(this.companySettings);

      this.logsFacade.saveLog('New Region saved' + this.regionModel.region);
      this.router.navigate(['']);
    }
  }
}
