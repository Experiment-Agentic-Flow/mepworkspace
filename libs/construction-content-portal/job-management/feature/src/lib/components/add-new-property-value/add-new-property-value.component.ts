import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MapStatusEnum, NewPropertyValueDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-add-new-property-value',
  templateUrl: './add-new-property-value.component.html',
  styleUrls: ['./add-new-property-value.component.scss'],
})
export class AddNewPropertyValueComponent implements OnInit {

  @Output() emitMappedTo: EventEmitter<any> = new EventEmitter();
  readonly translationBaseSelector = 'jobManagement';
  public lookUpTable: string;
  public value: string;
  public isAddNewPropertyValueDialogVisible$: Observable<NewPropertyValueDialog>;
  private unsubscribe = new Subject<void>();

  constructor(
    private jobManagamentFacade: JobManagementFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  ngOnInit(): void {
    this.isAddNewPropertyValueDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyValueDialogVisible$;
    // Using static value until API's are ready
    this.lookUpTable = 'Table 1';
  }

  public onAddNewPropertyValueDialogClose() {
    let newPropertyValueDialog = {
      flag: false,
      propertyValueData: {
        id: null,
        providedName: null,
        mappedTo: null,
        mapStatus: null,
      },
    };
    this.jobManagamentFacade.handleAddNewPropertyValueDialog(newPropertyValueDialog);
  }

  public disabledSubmitButton() {
    return this.lookUpTable && this.value ? false : true;
  }

  public onSubmitNewPropertyValue() {
    this.isAddNewPropertyValueDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe((res) => {
      res.propertyValueData.mappedTo = this.value;
      res.propertyValueData.mapStatus = MapStatusEnum.PendingApproval;
      res.flag = false;
    });
    this.emitMappedTo.emit();
    const message: string = this.translocoService.translate('jobManagement.requestSubmitted');
    this.toastService.success(message, 'newPropertyAddedToastSuccess');
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
