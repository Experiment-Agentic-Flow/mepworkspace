import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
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
    private router: Router,
    private publicService: PublicService,
  ) { }

  ngOnInit(): void {
  }

  public login(): boolean {
    this.identityService.navigateToTIDLogin(this.router.url);
    return false;
  }

  public showVideoComponent() {
    this.publicService.setShowManufacturerFeature(false);
    this.publicService.setShowDistributorFeature(false);
    this.publicService.setShowContractorFeature(false);
  }

  public showManufacturerFeature() {
    this.publicService.setShowManufacturerFeature(true);
    this.publicService.setShowDistributorFeature(false);
    this.publicService.setShowContractorFeature(false);
  }

  public showDistributorFeature() {
    this.publicService.setShowDistributorFeature(true);
    this.publicService.setShowContractorFeature(false);
    this.publicService.setShowManufacturerFeature(false);
  }

  public showContractorFeature() {
    this.publicService.setShowContractorFeature(true);
    this.publicService.setShowManufacturerFeature(false);
    this.publicService.setShowDistributorFeature(false);
  }
}
