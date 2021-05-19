import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { delay, map, switchMap } from 'rxjs/operators';
import { ContractsService } from '@hcworkspace/hcui/contracts/data-access';
import { Contract, ContractStatus } from '@hcworkspace/data-models/estimate-models';
@Component({
  selector: 'mep-contract-panel',
  templateUrl: './contract-panel.component.html',
  styleUrls: ['./contract-panel.component.scss'],
})
export class ContractPanelComponent implements OnInit {
  @ViewChild('contractId') contractIdInput;
  @Input() mode: 'add' | 'edit' = 'add';
  @Input() opened: boolean;
  @Input() showBusy: boolean;
  @Output() panelClosed = new EventEmitter<boolean>();
  @Output() createContract = new EventEmitter<Contract>();

  contractForm: FormGroup;
  hasSubmit: boolean;
  contractStatuses: { value: ContractStatus; text: string }[] = [];
  selectedStatus: ContractStatus;

  get contractId() {
    return this.contractForm.get('contractId');
  }

  get hasContractIdFailedRequiredValidation() {
    return this.contractId.errors?.required && (this.contractId.dirty || this.hasSubmit);
  }

  get hasDuplicateContractId() {
    return this.contractId.errors?.duplicateId;
  }

  get hasContractIdErrors() {
    return this.hasContractIdFailedRequiredValidation || this.hasDuplicateContractId || this.hasValidContractIdError;
  }

  get hasValidContractIdError() {
    return this.contractId.errors?.whitespace;
  }

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private contractsService: ContractsService
  ) { }

  ngOnInit(): void {
    const translatedStatuses = this.translocoService.translateObject('contracts.contractStatuses');
    this.contractStatuses.push({
      text: translatedStatuses[ContractStatus.InProgress],
      value: ContractStatus.InProgress,
    });
    this.contractStatuses.push({ text: translatedStatuses[ContractStatus.OnHold], value: ContractStatus.OnHold });
    this.contractStatuses.push({ text: translatedStatuses[ContractStatus.Complete], value: ContractStatus.Complete });
    this.selectedStatus = ContractStatus.InProgress;

    this.contractForm = this.createContractFormGroup();
  }

  onCancelClicked() {
    this.closePanel();
  }

  onSliderClosed() {
    this.closePanel();
  }

  onSliderOpened() {
    this.hasSubmit = false;
    this.contractForm = this.createContractFormGroup();
    this.contractIdInput.nativeElement.focus();
  }

  endEditId() {
    const trimmedId = this.contractId.value.trim();
    if (this.contractId.value !== trimmedId) {
      this.contractId.disable();  // Prevent re-validation
      this.contractId.setValue(trimmedId);
      this.contractId.enable();
    }
  }

  onSubmit() {
    this.hasSubmit = true;

    if (!this.contractForm.valid) {
      return;
    }

    const contract: Contract = {
      id: undefined,
      contractId: this.contractForm.get('contractId').value.trim(),
      description: this.contractForm.get('contractDescription').value
        ? this.contractForm.get('contractDescription').value.trim()
        : '',
      name: this.contractForm.get('contractName').value ? this.contractForm.get('contractName').value.trim() : '',
      status: this.contractForm.get('contractStatus').value,
      createdDate: undefined,
    };

    this.createContract.emit(contract);
  }

  private createContractFormGroup() {
    return this.formBuilder.group({
      contractId: ['', [Validators.required], this.customUniqueIdValidator.bind(this)],
      contractName: [],
      contractDescription: [],
      contractStatus: [this.selectedStatus, []],
    });
  }

  private closePanel() {
    this.panelClosed.emit(false);
  }

  customUniqueIdValidator(control: AbstractControl) {
    if (control.value.trim().length === 0) {
      return of(null);
    }
    return of({ duplicateId: true }).pipe(
      delay(500),
      switchMap((validationFailed) => {
        return this.contractsService
          .contractExists(control.value.trim())
          .pipe(map((contractExists) => (contractExists ? validationFailed : null)));
      })
    );
  }
}
