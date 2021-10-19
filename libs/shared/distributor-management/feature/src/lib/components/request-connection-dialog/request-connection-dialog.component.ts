import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-request-connection-dialog',
  templateUrl: './request-connection-dialog.component.html',
  styleUrls: ['./request-connection-dialog.component.scss'],
})
export class RequestConnectionDialogComponent implements OnInit {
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
    private dialogRef: DialogRef
  ) {}

  ngOnInit(): void {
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
    // submit logic here
  }

  onCancelForm() {
    this.dialogRef.close();
  }
}
