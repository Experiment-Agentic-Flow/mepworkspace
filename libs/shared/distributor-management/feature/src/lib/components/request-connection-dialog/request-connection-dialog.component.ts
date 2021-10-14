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

  public get distributorMessageLength() {
    return this.requestDistributorConnectionForm?.get('distributorMessage')?.value?.length || 0;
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

  onSubmitForm() {
    // submit logic here
  }

  onCancelForm() {
    this.dialogRef.close();
  }
}
