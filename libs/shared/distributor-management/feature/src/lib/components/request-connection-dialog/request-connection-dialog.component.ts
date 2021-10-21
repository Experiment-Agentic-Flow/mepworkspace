import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ToastService } from '@hcworkspace/utils-common';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { DistributorManagementFacade } from '@hcworkspace/shared/distributor-management/data-access';
import { Distributor, DistributorStatus } from '@hcworkspace/shared/distributor-management/model';

@Component({
  selector: 'mep-request-connection-dialog',
  templateUrl: './request-connection-dialog.component.html',
  styleUrls: ['./request-connection-dialog.component.scss'],
})
export class RequestConnectionDialogComponent implements OnInit, OnDestroy {
  private unsubscribe = new Subject();
  distributor: Distributor;
  requestDistributorConnectionForm: FormGroup;
  activeAccountOptions: { key: string; value: any }[];
  currentActiveAccountOption: string;
  distributorMessageMaxLength = 100;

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
    return this.activeAccountControl.value.key === 'yes' && (this.accountNumberControl.value ?? '').trim() === '';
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
    this.setupSubmitRequestStream();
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
    this.distributorManagementFacade.submitConnectionRequest(
      this.distributor,
      this.accountNumberControl.value,
      this.distributorMessageControl.value
    );
  }

  onCancelForm() {
    this.dialogRef.close();
  }

  private setupSubmitRequestStream() {
    this.distributorManagementFacade.isSubmitConnectionRequestSuccess$
      .pipe(
        filter((success) => success),
        takeUntil(this.unsubscribe)
      )
      .subscribe((_) => {
        this.distributorManagementFacade.resetSubmitConnectionRequestFlags();
        this.dialogRef.close();
        this.toastService.success(
          this.translocoService.translateObject('distributorManagement.addDistributors.submitRequestSuccess')
        );
      });

    this.distributorManagementFacade.isSubmitConnectionRequestFailed$
      .pipe(
        filter((failed) => failed),
        takeUntil(this.unsubscribe)
      )
      .subscribe((_) => {
        this.distributorManagementFacade.resetSubmitConnectionRequestFlags();
        this.toastService.error(
          this.translocoService.translateObject('distributorManagement.addDistributors.submitRequestFailure')
        );
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
