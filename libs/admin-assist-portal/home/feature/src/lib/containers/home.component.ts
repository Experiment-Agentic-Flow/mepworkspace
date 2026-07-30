import { Component, OnInit } from '@angular/core';
import { StateService } from '../application-services/state.service';
import {
  CounterTypeEnum,
  DistributorSummary,
  SummaryCounters,
  ToastMessageConfig,
} from '@hcworkspace/admin-assist-portal/app';
import { PieColorEnum } from '../models/pie-color.enum';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { PieSection } from '../models/pie-section.model';
import { filter } from 'rxjs';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { InfoModal } from '@hcworkspace/admin-assist-portal/shared/model';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  standalone: false,
})
export class HomeComponent implements OnInit {
  abs = Math.abs;
  showSkeleton: boolean = false;
  firstName: string = undefined;
  lastUpdate: string = undefined;
  distributorSummary: DistributorSummary = undefined;
  pieSections: Array<PieSection> = new Array<PieSection>();

  //Counts
  priceFilesCount: number = 0;
  distributorHqsCount: number = 0;
  distributorBranchesCount: number = 0;
  relationshipsApprovedCount: number = 0;
  newlyApprovedRelationshipsCount: number = 0;

  //Percentages
  distributorHqsPercentage: number = 0;
  distributorBranchesPercentage: number = 0;
  relationshipsApprovedPercentage: number = 0;
  newlyApprovedRelationshipsPercentage: number = 0;

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private sharedApiService: SharedApiService,
    private stateService: StateService
  ) {}

  ngOnInit() {
    this.showSkeleton = true;
    this.stateService.userName$.subscribe((userName) => {
      this.firstName = userName.split(' ')[0];
    });

    this.stateService.getDistributorSummary();

    this.stateService.isLoadDistributorSummaryFailure$.subscribe((_) => {
      this.showSkeleton = false;
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to load the page data!', 'error'));
    });

    this.stateService.distributorSummary$
      .pipe(filter((summary): summary is DistributorSummary => !!summary))
      .subscribe((summary) => {
        this.showSkeleton = false;
        this.distributorSummary = summary;

        const dateTime = new Date(this.distributorSummary.lastRefreshedDateTimeUtc! + 'Z');
        const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        this.lastUpdate = dateTime.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',"Kafka": {
        "Streams": [
            {
                "Key": "ParseDocumentRequested",
                "Topic": {
                    "Name": "DocumentIntelligence.ParseDocument.ParseRequested",
                    "ProducerSettings": {
                        "Retry": {
                            "Enabled": true,
                            "RetryCount": 3,
                            "Interval": 500
                        }
                    }
                }
            }
        ]
    }
          hour12: true,
          timeZone: browserTimeZone,
        });

        const distributorHqs = this.calculateCounterData(
          summary.summaryCounters,
          CounterTypeEnum.DistributorHqsCount,
          CounterTypeEnum.DistributorHqsPreviousCount
        );
        this.distributorHqsCount = distributorHqs.current;
        this.distributorHqsPercentage = distributorHqs.percentage;

        const distributorBranches = this.calculateCounterData(
          summary.summaryCounters,
          CounterTypeEnum.DistributorBranchesCount,
          CounterTypeEnum.DistributorBranchesPreviousCount
        );
        this.distributorBranchesCount = distributorBranches.current;
        this.distributorBranchesPercentage = distributorBranches.percentage;

        const relationshipsApproved = this.calculateCounterData(
          summary.summaryCounters,
          CounterTypeEnum.RelationshipsApprovedCount,
          CounterTypeEnum.RelationshipsApprovedPreviousCount
        );
        this.relationshipsApprovedCount = relationshipsApproved.current;
        this.relationshipsApprovedPercentage = relationshipsApproved.percentage;

        const newlyApprovedRelationships = this.calculateCounterData(
          summary.summaryCounters,
          CounterTypeEnum.NewlyApprovedRelationshipsCount,
          CounterTypeEnum.NewlyApprovedRelationshipsPreviousCount
        );
        this.newlyApprovedRelationshipsCount = newlyApprovedRelationships.current;
        this.newlyApprovedRelationshipsPercentage = newlyApprovedRelationships.p"Kafka": {
        "Streams": [
            {
                "Key": "ParseDocumentRequested",
                "Topic": {
                    "Name": "DocumentIntelligence.ParseDocument.ParseRequested",
                    "ProducerSettings": {
                        "Retry": {
                            "Enabled": true,
                            "RetryCount": 3,
                            "Interval": 500
                        }
                    }
                }
            }
        ]
    }ercentage;

        this.priceFilesCount = this.getCounterValue(summary.summaryCounters, CounterTypeEnum.PriceFilesOldCount);

        this.populatePie();
      });
  }

  onSearchClick() {
    this.router.navigate(['/', AdminAssistPortalRoutes.BranchSearch]);
  }

  onViewIntegrationsClick() {
    this.router.navigate(['/', AdminAssistPortalRoutes.IntegratedDistributors]);
  }

  onTrackIntegrationsClick() {
    this.router.navigate(['/', AdminAssistPortalRoutes.DistributorIntegrations]);
  }

  onGoToSourcingClick() {
    window.open(this.stateService.sourcingReportsUrl, '_blank');
  }

  comingSoonWarning() {
    let infoModal = new InfoModal();
    infoModal = {
      ...infoModal,
      title: this.translocoService.translate('home.infoModal.title'),
      subtitle: this.translocoService.translate('home.infoModal.subtitle'),
      primaryBtnText: this.translocoService.translate('home.infoModal.confirmBtn'),
      secondaryBtnText: undefined,
      useEvents: false,
    } as InfoModal;

    this.sharedApiService.showModal(infoModal);
  }

  private populatePie() {
    const expiredRelationships = this.getCounterValue(
      this.distributorSummary.summaryCounters,
      CounterTypeEnum.RelationshipsExpiredCount
    );
    const authorizedForApprovalRelationships = this.getCounterValue(
      this.distributorSummary.summaryCounters,
      CounterTypeEnum.RelationshipsAuthorizedForApprovalCount
    );
    const contractorRequestedRelationships = this.getCounterValue(
      this.distributorSummary.summaryCounters,
      CounterTypeEnum.RelationshipsContractorRequestedCount
    );
    const rejectedRelationships = this.getCounterValue(
      this.distributorSummary.summaryCounters,
      CounterTypeEnum.RelationshipsRejectedCount
    );
    const submittedToDistributorRelationships = this.getCounterValue(
      this.distributorSummary.summaryCounters,
      CounterTypeEnum.RelationshipsSubmittedToDistributorCount
    );
    const approvedRelationships = this.getCounterValue(
      this.distributorSummary.summaryCounters,
      CounterTypeEnum.RelationshipsApprovedCount
    );

    this.pieSections = [
      {
        label: 'Requested',
        value: contractorRequestedRelationships,
        color: PieColorEnum.Orange,
        id: 'requestedRelationships',
      },
      {
        label: 'Submitted to Distributor',
        value: submittedToDistributorRelationships,
        color: PieColorEnum.Blue,
        id: 'submittedToDistributorRelationships',
      },
      {
        label: 'Authorized for Approval',
        value: authorizedForApprovalRelationships,
        color: PieColorEnum.GreenLight,
        id: 'authorizedForApprovalRelationships',
      },
      { label: 'Approved', value: approvedRelationships, color: PieColorEnum.GreenDark, id: 'approvedRelationships' },
      { label: 'Rejected', value: rejectedRelationships, color: PieColorEnum.Red, id: 'rejectedRelationships' },
      { label: 'Expired', value: expiredRelationships, color: PieColorEnum.Grey, id: 'expiredRelationships' },
    ] as Array<PieSection>;
  }

  private calculateCounterData(
    counters: SummaryCounters[],
    currentType: CounterTypeEnum,
    previousType: CounterTypeEnum
  ): { current: number; previous: number; percentage: number } {
    let percentage = 0;
    const current = this.getCounterValue(counters, currentType);
    const previous = this.getCounterValue(counters, previousType);

    if (previous === 0) {
      percentage = current > 0 ? 100 : 0;
    } else {
      const raw = ((current - previous) / previous) * 100;
      percentage = isNaN(raw) ? 0 : parseFloat(raw.toFixed(2));
    }

    return { current, previous, percentage };
  }

  private getCounterValue(counters: SummaryCounters[], type: string): number {
    const counter = counters.find((c) => c.counterType === type);

    return counter?.counterValue;
  }
}
