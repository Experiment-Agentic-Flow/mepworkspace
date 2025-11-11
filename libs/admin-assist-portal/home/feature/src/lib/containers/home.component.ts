import { Component, OnInit } from '@angular/core';
import { StateService } from '../application-services/state.service';
import { CounterTypeEnum, DistributorsSummary, SummaryCounters } from '@hcworkspace/admin-assist-portal/app';
import { PieColorEnum } from '../models/pie-color.enum';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { PieSection } from '../models/pie-section.model';
import { filter, take } from 'rxjs';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  standalone: false,
})
export class HomeComponent implements OnInit {
  abs = Math.abs;
  showToast: boolean = false;
  showSkeleton: boolean = false;
  firstName: string = undefined;
  lastUpdate: string = undefined;
  distributorsSummary: DistributorsSummary = undefined;
  pieSections: Array<PieSection> = new Array<PieSection>();
  
  //Counts
  priceFilesCount: number = 0;
  distributorHqsCount: string = '0';
  distributorBranchesCount: string = '0';
  relationshipsApprovedCount: string = '0';
  newlyApprovedRelationshipsCount: string = '0';

  //Percentages
  distributorHqsPercentage: number = 0;
  distributorBranchesPercentage: number = 0;
  relationshipsApprovedPercentage: number = 0;
  newlyApprovedRelationshipsPercentage: number = 0;

  constructor(private router: Router, private stateService: StateService) {}

  ngOnInit() {
    this.showSkeleton = true;
    this.stateService.userName$.subscribe((userName) => {
      this.firstName = userName.split(' ')[0];
    });

    this.stateService.getDistributorsSummary();  

    this.stateService.isLoadDistributorsSummaryFailure$.subscribe((_) => {
      this.showToast = true;
      this.showSkeleton = false;
    });

    this.stateService.distributorsSummary$.pipe(filter((summary): summary is DistributorsSummary => !!summary)).subscribe((summary) => {
      if(summary) {
        this.showSkeleton = false;
        this.distributorsSummary = summary;
        
        const dateTime = new Date(this.distributorsSummary.lastRefreshedDateTimeUtc! + 'Z');
        const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        this.lastUpdate = dateTime.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: browserTimeZone });

        const distributorHqs = this.calculateCounterData(summary.summaryCounters, CounterTypeEnum.DistributorHqsCount, CounterTypeEnum.DistributorHqsPreviousCount);
        this.distributorHqsCount = distributorHqs.current;
        this.distributorHqsPercentage = distributorHqs.percentage;

        const distributorBranches = this.calculateCounterData(summary.summaryCounters, CounterTypeEnum.DistributorBranchesCount, CounterTypeEnum.DistributorBranchesPreviousCount);
        this.distributorBranchesCount = distributorBranches.current;
        this.distributorBranchesPercentage = distributorBranches.percentage;

        const relationshipsApproved = this.calculateCounterData(summary.summaryCounters, CounterTypeEnum.RelationshipsApprovedCount, CounterTypeEnum.RelationshipsApprovedPreviousCount);
        this.relationshipsApprovedCount = relationshipsApproved.current;
        this.relationshipsApprovedPercentage = relationshipsApproved.percentage;

        const newlyApprovedRelationships = this.calculateCounterData(summary.summaryCounters, CounterTypeEnum.NewlyApprovedRelationshipsCount, CounterTypeEnum.NewlyApprovedRelationshipsPreviousCount);
        this.newlyApprovedRelationshipsCount = newlyApprovedRelationships.current;
        this.newlyApprovedRelationshipsPercentage = newlyApprovedRelationships.percentage;

        this.priceFilesCount = this.getCounterValue(summary.summaryCounters, CounterTypeEnum.PriceFilesOldCount);

        this.populatePie();
      }
    });
  }

  onSearchClick() {
    this.router.navigate(['/', AdminAssistPortalRoutes.BranchSearch]);
  }

  onGoToSourcingClick() {
    window.open(this.stateService.sourcingReportsUrl, '_blank');
  }

  private populatePie() {
    const expiredRelationships = this.getCounterValue(this.distributorsSummary.summaryCounters, CounterTypeEnum.RelationshipExpiredCount);
    const authorizedForApprovalRelationships = this.getCounterValue(this.distributorsSummary.summaryCounters, CounterTypeEnum.RelationshipsAuthorizedForApprovalCount);
    const contractorRequestedRelationships = this.getCounterValue(this.distributorsSummary.summaryCounters, CounterTypeEnum.RelationshipsContractorRequestedCount);
    const rejectedRelationships = this.getCounterValue(this.distributorsSummary.summaryCounters, CounterTypeEnum.RelationshipsRejectedCount);
    const submittedToDistributorRelationships = this.getCounterValue(this.distributorsSummary.summaryCounters, CounterTypeEnum.RelationshipsSubmittedToDistributorCount);
    const approvedRelationships = this.getCounterValue(this.distributorsSummary.summaryCounters, CounterTypeEnum.RelationshipsApprovedCount);

    this.pieSections = [
      { label: 'Requested', value: contractorRequestedRelationships.toLocaleString(), color: PieColorEnum.Orange },
      { label: 'Submitted to Distributor', value: submittedToDistributorRelationships.toLocaleString(), color: PieColorEnum.Blue },
      { label: 'Authorized for Approval', value: authorizedForApprovalRelationships.toLocaleString(), color: PieColorEnum.GreenLight },
      { label: 'Approved', value: approvedRelationships.toLocaleString(), color: PieColorEnum.GreenDark },
      { label: 'Rejected', value: rejectedRelationships.toLocaleString(), color: PieColorEnum.Red },
      { label: 'Expired', value: expiredRelationships.toLocaleString(), color: PieColorEnum.Grey },
    ] as Array<PieSection>;
  }

  private calculateCounterData(
    counters: SummaryCounters[],
    currentType: CounterTypeEnum,
    previousType: CounterTypeEnum
  ): { current: string; previous: string; percentage: number } {
    const currentValue = this.getCounterValue(counters, currentType);
    const previousValue = this.getCounterValue(counters, previousType);

    const percentage = previousValue 
      ? parseFloat(((currentValue - previousValue) / previousValue * 100).toFixed(2)) 
      : 0;

    const current = currentValue.toLocaleString();
    const previous = previousValue.toLocaleString();

    return { current, previous, percentage };
  }

  private getCounterValue(counters: SummaryCounters[], type: string): number {
    const counter = counters.find(c => c.counterType === type);

    return counter?.counterValue;
  }
}