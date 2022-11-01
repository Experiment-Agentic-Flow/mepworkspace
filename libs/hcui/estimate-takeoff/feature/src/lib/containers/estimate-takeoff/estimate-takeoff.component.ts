import { DoCheck } from '@angular/core';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
})
export class EstimateTakeoffComponent implements OnInit, DoCheck {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  URL_ROOT = '/estimate-takeoff';
  activeToolbarItem = ToolbarOptions.AuditTrail;
  showDuctworkTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;

  constructor(private router: Router, private stateService: StateService) {}

  ngDoCheck(): void {
    this.activeToolbarItem = <ToolbarOptions>this.router.url.split('/').pop();
  }

  ngOnInit() {
    this.showDuctworkTakeoff$ = this.stateService.hvacIndustryEnabled$;
    this.showAssembliesTakeoff$ = this.stateService.isAssembliesTakeoffEnabled$;
  }

  onTakeoffToolbarSearch() {
    this.router.navigateByUrl(`${this.URL_ROOT}/search`);
  }

  onTakeoffToolbarCustomItem() {
    this.router.navigateByUrl(`${this.URL_ROOT}/custom-item`);
  }

  onTakeoffToolbarAuditTrail() {
    this.router.navigateByUrl(`${this.URL_ROOT}/audit-trail`);
  }

  onTakeOffToolbarFavoritesTakeoff() {
    this.router.navigateByUrl(`${this.URL_ROOT}/favorites`);
  }

  onTakeoffToolbarAssembliesTakeoff() {
    this.router.navigateByUrl(`${this.URL_ROOT}/assemblies`);
  }
}
