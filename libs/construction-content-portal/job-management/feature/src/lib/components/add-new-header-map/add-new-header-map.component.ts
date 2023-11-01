import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MapStatusEnum, NewPropertyDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mep-add-new-header-map',
  templateUrl: './add-new-header-map.component.html',
  styleUrls: ['./add-new-header-map.component.scss'],
})
export class AddNewHeaderMapComponent implements OnInit {
  readonly translationBaseSelector = 'jobManagement';
  public propertyGroup: string;
  public headerName: string;
  public definition: string;
  public propertyGroupList = [
    'Manufacturer',
    'Reference IDs',
    'Core Properties',
    'Pricing',
    'Attribution',
    'Specifications',
  ];
  public isAddNewPropertyDialogVisible$: Observable<NewPropertyDialog>;
  private unsubscribe = new Subject<void>();

  constructor(
    private jobManagamentFacade: JobManagementFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  ngOnInit(): void {
    this.isAddNewPropertyDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyDialogVisible$;
  }

  public mousewheel(event: any) {
    event.stopPropagation();
  }

  public onAddNewPropertyDialogClose() {
    let newPropertyDialog = {
      flag: false,
      jobConfigData: {
        id: null,
        importedFileHeader: null,
        sampleValue: null,
        mappedTo: null,
        businessRule: null,
        notes: null,
        mapStatus: null,
        approvalStatus: null,
      },
    };
    this.jobManagamentFacade.handleAddNewPropertyDialog(newPropertyDialog);
  }

  public disabledSubmitButton() {
    if (this.propertyGroup && this.headerName && this.definition) {
      return false;
    } else {
      return true;
    }
  }

  public onSubmitNewProperty() {
    this.isAddNewPropertyDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe((res) => {
      res.jobConfigData.mappedTo = this.headerName;
      res.jobConfigData.mapStatus = MapStatusEnum.PendingApproval;
      res.flag = false;
    });

    const message: string = this.translocoService.translate('jobManagement.requestSubmitted');
    this.toastService.success(message, 'newPropertyAddedToastSuccess');
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
