import { CustomerFacade } from '@hcworkspace/persist';
import { Component, OnInit, ViewChild } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { AuthFacade } from '@hcworkspace/persist';
import { Router } from '@angular/router';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { map } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { RegionViewModel } from '../models/region-model';

@Component({
  selector: 'mep-region-selection',
  templateUrl: './region-selection.component.html',
  styleUrls: ['./region-selection.component.scss']
})
export class RegionSelectionComponent implements OnInit {
  @ViewChild(DxFormComponent, { static: true }) regionForm: DxFormComponent;
  regionViewModel: RegionViewModel = new RegionViewModel();
  regions: string[] = ['Canada', 'United Kingdom', 'United States'];

  constructor(private customerFacade: CustomerFacade, private logsFacade: LogsFacade, private router: Router) {}

  ngOnInit() {}

  submitRegion(e) {
    e.preventDefault();
    if (this.regionForm.instance.validate().isValid) {
      this.customerFacade.saveCustomerRegion(this.regionViewModel.region);
      this.logsFacade.saveLog('New Region saved' + this.regionViewModel.region);
      this.router.navigate(['']);
    }
  }
}
