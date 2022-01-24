import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ToastService } from '@hcworkspace/utils-common';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { DistributorManagementService } from '@hcworkspace/shared/content/distributor/management/data-access';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

@Component({
  selector: 'mep-request-connection-dialog',
  templateUrl: './request-connection-dialog.component.html',
  styleUrls: ['./request-connection-dialog.component.scss'],
})
export class RequestConnectionDialogComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject();
  distributor: Distributor;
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
    private distributorManagementService: DistributorManagementService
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
    this.distributorManagementService
      .submitConnectionRequest(this.distributor, this.accountNumberControl.value, this.distributorMessageControl.value)
      .subscribe(
        (res) => {
          this.dialogRef.close(true);
          this.toastService.success(
            this.translocoService.translateObject('distributorManagement.addDistributors.submitRequestSuccess')
          );
        },
        (err) => {
          this.showBusy = false;
          this.toastService.error(
            this.translocoService.translateObject('distributorManagement.addDistributors.submitRequestFailure')
          );
        }
      );
  }

  onCancelForm() {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
