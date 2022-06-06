import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
})
export class EstimateTakeoffComponent implements OnInit, OnDestroy {
  alive = true;
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  URL_ROOT = '/estimate-takeoff';
  activeToolbarItem = ToolbarOptions.AuditTrail;
  showAssemblies$: Observable<boolean>;

  constructor(
    private router: Router,
    private stateService: StateService) {}

  ngOnInit() {
    this.activeToolbarItem = <ToolbarOptions>this.router.url.split('/').pop();
    this.showAssemblies$ = this.stateService.enableCraftTableAssembly$;
  }

  ngOnDestroy(): void {
    this.alive = false;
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

  onTakeOffToolbarCraftTableAssembly() {
    this.router.navigateByUrl(`${this.URL_ROOT}/craft-table-assembly`);
  }

}
