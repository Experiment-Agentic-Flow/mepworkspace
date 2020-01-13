import {
  CustomerFacade,
  CompanySettings,
  Customer,
  RegionRecord,
  LicenseFacade,
  UKSettings,
  USSettings
} from '@hcworkspace/persist';
import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { DxFormComponent } from 'devextreme-angular';
import { LogsFacade } from '@hcworkspace/logger';
import { take, map, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { DxiItemComponent } from 'devextreme-angular/ui/nested/item-dxi';
import { Subscription } from 'rxjs';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit {
  @ViewChild('regionSelectBox', { static: true }) regionSelectBox: DxiItemComponent
  companySettingsModel: CompanySettings = {
    region: null,
    tenant: null,
    regionSettings: null
  };

  regionsRecord: RegionRecord = {
    UK: this.translocoService.translate('region.UK'),
    US: this.translocoService.translate('region.US'),
    CA: this.translocoService.translate('region.CA')
  };
  regions = Object.entries(this.regionsRecord).map(([regionKey, regionValue]) => {
    return { region: regionKey, localisedRegion: regionValue };
  });

  regionSubscription: Subscription;
  buttonText: string;
  isRegionSaved: boolean = false;
  constructor(
    private customerFacade: CustomerFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.customerFacade.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.companySettingsModel.tenant = customer.accountId;
      }
    });   
    this.buttonText = this.translocoService.translate('continue');
  }
  ngAfterViewInit(){
    this.customerFacade.region$.pipe(take(1)).subscribe((region: string) => {
      if (region && region.length > 0) {
        this.regionSelectBox.instance.readOnly = this.isRegionSaved = true;
        this.regionSelectBox.instance.placeholder = this.translocoService.translate('region.selectBoxTextReadOnly');
      }
    });
  }
  onRegionSelectionFormSubmit(e) {
    e.preventDefault();

    if (this.companySettingsModel.region) {
      this.customerFacade.addCompanySettings(this.companySettingsModel);
     this.regionSubscription =  this.customerFacade.region$.pipe(filter(region => region && region.length > 0)).subscribe(() => {
        this.goToEstimates();
      });
    }
  }

  ngOnDestroy(){
    this.regionSubscription.unsubscribe();
  }

  goToEstimates() {
    this.router.navigate(['estimates']);
  }
}
