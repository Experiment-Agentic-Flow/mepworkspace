import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Contractor, DistributorUserModel, RelationshipStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-sxui-contractors-relationship-details',
  templateUrl: './relationship-details.component.html',
  styleUrls: ['./relationship-details.component.scss']
})
export class RelationshipDetailsComponent implements OnInit, OnDestroy {
  @Input() rowData: Contractor;

  defaultPageSize = 100;
  paginationConfig = {
    page: 1,
    pageSize: this.defaultPageSize
  };
  assignedContacts: DistributorUserModel[] = [];
  showSpinner = true;
  readonly translationBaseSelector = 'manageContractors.contractorsListGrid';
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private manageContractorsFacade: ManageContractorsFacade) {
  }

  ngOnInit() {
    this.manageContractorsFacade.loadDistributorContacts(this.paginationConfig.page, this.paginationConfig.pageSize, this.rowData.relationshipId);

    this.manageContractorsFacade.getDistributorContacts$.pipe(takeUntil(this.unsubscribe$)).subscribe((distributorContacts) => {
      if (distributorContacts !== null) {
        this.assignedContacts = distributorContacts?.items.map((contact) => {
          return {
            attachmentFlag: contact.attachAnalysisToNotification,
            distributorContactId: contact.id,
            notificationFlag: contact.notifyOfRequests,
            userName: contact.distributorUser.name,
            imageSrc: '/assets/images/profile.svg'
          };
        }) as DistributorUserModel[];

        this.showSpinner = false;
      }
    });

    this.manageContractorsFacade.isLoadDistributorContactFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => this.showSpinner = false);
  }

  relationshipSideModalData: number[] = [0, 1, 2];

  public getImageUrl = (index: number) => {
    const basePath = '/assets/images/';
    switch (index) {
      case 0:
        return basePath + 'user.svg';

      case 1:
        return basePath + 'location.svg';

      case 2:
        return basePath + 'contact.svg';
    }
  };

  public getAccordianHeaderTranslation = (index: number) => {
    switch (index) {
      case 0:
        return 'contractorDetails';

      case 1:
        return 'branchDetails';

      case 2:
        return 'pointofContact';

      default:
        return 'unknown';
    }
  };

  public getStatusColorClass = (status: string) => {
    return 'relationship-details-' + status.replace(/\s/g, '').toLocaleLowerCase();
  };

  public getTranslation = (status: string) => {
    switch (status && status.toLocaleLowerCase()) {
      case RelationshipStatusEnum.Approved.toLocaleLowerCase():
        return 'approved';

      case RelationshipStatusEnum.Pending.toLocaleLowerCase():
        return 'pending';

      case RelationshipStatusEnum.Rejected.toLocaleLowerCase():
        return 'rejected';

      default:
        return 'unknown';
    }
  };

  ngOnDestroy() {
    this.unsubscribe$.next();

    this.manageContractorsFacade.resetDistributorContactsData();
  }
}
