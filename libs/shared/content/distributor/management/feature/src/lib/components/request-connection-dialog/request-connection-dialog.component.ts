import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject, take } from 'rxjs';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { SearchedDistributor } from '@hcworkspace/shared/content/distributor/management/model';

@Component({
  selector: 'mep-request-connection-dialog',
  templateUrl: './request-connection-dialog.component.html',
  styleUrls: ['./request-connection-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RequestConnectionDialogComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  distributor: SearchedDistributor;
  requestDistributorConnectionForm: FormGroup;
  activeAccountOptions: { key: string; value: any }[];
  currentActiveAccountOption: string;
  distributorMessageMaxLength = 100;
  showBusy = false;

  public get distributorMessageControl() {
    return this.requestDistributorConnectionForm?.get('distributorMessage');
  }

  public get accountNumberControl() {
    return this.requestDistributorConnectionForm?.get('accountNumber');
  }

  public get activeAccountControl() {
    return this.requestDistributorConnectionForm?.get('activeAccount');
  }

  public get isSendRequestConnectionDisabled() {
    return this.activeAccountControl.value?.key === 'yes' && (this.accountNumberControl.value ?? '').trim() === '';
  }

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private dialogRef: DialogRef,
    private distributorManagementFacade: DistributorManagementFacade
  ) {}

  ngOnInit(): void {
    this.distributor = this.dialogRef.data.distributor;

    this.activeAccountOptions = Object.entries(
      this.translocoService.translateObject(
        'distributorManagement.requestDistributorConnectionDialog.activeAccountOptions'
      )
    )
      .map(([key, value]) => ({
        key: key,
        value: value,
      }))
      .reverse();
    this.setupRequestDistributorConnectionForm();
  }

  setupRequestDistributorConnectionForm() {
    this.requestDistributorConnectionForm = this.formBuilder.group({
      activeAccount: this.activeAccountOptions.find((option) => option.key === 'yes'),
      accountNumber: '',
      distributorMessage: '',
    });
  }

  onActiveAccountOptionChanged() {
    this.accountNumberControl.setValue('');
  }

  onSubmitForm() {
    this.showBusy = true;

    this.distributorManagementFacade.createRelationship({
      distributorId: this.distributor.distributorId,
      accountNumber: this.accountNumberControl.value,
      message: this.distributorMessageControl.value,
    });

    this.distributorManagementFacade.isCreatedRelationshipSuccess$.pipe(take(1)).subscribe((_) => {
      this.dialogRef.close(true);
      this.toastService.success(
        this.translocoService.translateObject('distributorManagement.addDistributors.submitRequestSuccess')
      );
    });

    this.distributorManagementFacade.isCreatedRelationshipFailure$.pipe(take(1)).subscribe((_) => {
      this.showBusy = false;
      this.toastService.error(
        this.translocoService.translateObject('distributorManagement.addDistributors.submitRequestFailure')
      );
    });
  }

  onCancelForm() {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
