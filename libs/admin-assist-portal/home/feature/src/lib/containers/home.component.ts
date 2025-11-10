import { AfterViewInit, Component, OnInit } from '@angular/core';
import { StateService } from '../application-services/state.service';
import { DistributorsSummary } from '@hcworkspace/admin-assist-portal/app';
import { PieColor } from '../models/pie-color.enum';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  standalone: false,
})
export class HomeComponent implements OnInit, AfterViewInit {
  firstName: string = undefined;
  distributorsSummary: DistributorsSummary = undefined;
  readonly translationBaseSelector = 'home';
  browserData;
  showSkeleton: boolean = false;

  constructor(private router: Router, private stateService: StateService) {}

  ngOnInit() {    
    this.showSkeleton = true; 

    this.stateService.userName$.subscribe((userName) => {
      this.firstName = userName.split(' ')[0];
    });
    this.stateService.getDistributorsSummary();

    this.stateService.isLoadDistributorsSummaryFailure$.subscribe((_) => {
      this.showSkeleton = false;
    });

    this.stateService.distributorsSummary$.subscribe((summary) => {
      this.distributorsSummary = summary;
    });
  }

  ngAfterViewInit() {
    this.browserData = [
      { label: 'Requested', value: 5000, color: PieColor.Orange },
      { label: 'Submitted to Distributor', value: 5000, color: PieColor.Blue },
      { label: 'Authorized for Approval', value: 5000, color: PieColor.GreenLight },
      { label: 'Approved', value: 75000, color: PieColor.GreenDark },
      { label: 'Rejected', value: 5000, color: PieColor.Red },
      { label: 'Expired', value: 5000, color: PieColor.Grey },
    ];
  }

  onSearchClick() {
    this.router.navigate(['/', AdminAssistPortalRoutes.BranchSearch]);
  }

  onGoToSourcingClick() {
    
  }

  onSuggestClick() {
    
  }
}