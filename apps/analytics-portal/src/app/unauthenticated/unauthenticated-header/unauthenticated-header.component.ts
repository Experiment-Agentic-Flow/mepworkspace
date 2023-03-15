import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LogoutReasons } from '../../../../src/app/home/models/logout-reasons';
import { ToastService } from '../../../../src/app/services/toast.service';
import { IdentityService } from '../../../../src/app/services/identity.service';
import { PublicService } from '../../../../src/app/services/public.service';

@Component({
  selector: 'app-unauthenticated-header',
  templateUrl: './unauthenticated-header.component.html',
  styleUrls: ['./unauthenticated-header.component.scss']
})
export class UnauthenticatedHeaderComponent implements OnInit {

  @Input() currentRoute: string;

  constructor(
    private identityService: IdentityService,
    private publicService: PublicService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    if(sessionStorage.getItem(LogoutReasons.logoutReason) === LogoutReasons.userNotFound) {
      // eslint-disable-next-line max-len
      this.toastService.error('Looks like your account still needs to be set up. Someone will reach out to you within 2 business days to get you started!');
      sessionStorage.setItem(LogoutReasons.logoutReason, null);
    }
    if(sessionStorage.getItem(LogoutReasons.logoutReason) === LogoutReasons.distributor) {
      // eslint-disable-next-line max-len
      this.toastService.error('Distributor users are not currently supported.');
    }
  }

  public login(): boolean {
    sessionStorage.removeItem(LogoutReasons.logoutReason);
    this.identityService.navigateToTIDLogin(location.pathname);
    return false;
  }

  public showVideoComponent() {
    this.publicService.setShowManufacturerFeature(false);
    this.publicService.setShowContractorFeature(false);
  }

  public showManufacturerFeature() {
    this.publicService.setShowManufacturerFeature(true);
    this.publicService.setShowContractorFeature(false);
  }


  public showContractorFeature() {
    this.publicService.setShowContractorFeature(true);
    this.publicService.setShowManufacturerFeature(false);
  }
}
