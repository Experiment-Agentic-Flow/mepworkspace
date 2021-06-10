import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Category, DirectCost, TotalCost, Status } from '@hcworkspace/hcui/direct-costs/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-direct-costs-panel',
  templateUrl: './direct-costs-panel.component.html',
  styleUrls: ['./direct-costs-panel.component.scss'],
})
export class DirectCostsPanelComponent implements OnInit {
  @Input() isPanelOpened: boolean;
  @Input() totalCost: TotalCost;
  @Input() currencySymbol = '$';
  @Input('selectedDirectCost') set selectedDirectCost(value: DirectCost) {
    this.currentSelectedDirectCost = value;

    if (this.isPanelOpened) {
      this.onOpenPanel();
    }
  }
  @Output() closeDirectCostsPanel = new EventEmitter<any>();
  @Output() saveDirectCost = new EventEmitter<DirectCost>();
  @Output() calculateTotalCost = new EventEmitter<{ quantity: number; cost: number }>();

  directCostsForm: FormGroup;
  categories: { key: string; name: string }[];
  statuses: { key: string; name: string }[];
  currentStatus: { key: string; name: string };
  quantity: number;
  cost: number;
  isFormSubmitted: boolean;
  private currentSelectedDirectCost: DirectCost;

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.stateService.currencySymbol$.subscribe((symbol) => {
      this.currencySymbol = symbol;
    });
  }

  ngOnInit(): void {
    this.categories = new Array();
    this.statuses = new Array();
    this.quantity = null;
    this.cost = null;
    this.initForm();
  }

  initForm() {
    this.directCostsForm = this.formBuilder.group({
      category: [null, Validators.required],
      description: ['', Validators.required],
      status: Status.NonApproved,
      quantity: [null, this.conditionallyRequiredValidator],
      cost: [null, this.conditionallyRequiredValidator],
      total: null,
    });

    this.createCategorySelect();
    this.createStatusSelect();
  }

  private conditionallyRequiredValidator(formControl: AbstractControl) {
    if (!formControl.parent) {
      return null;
    }

    if (formControl.parent.get('status').value === Status.Approved) {
      return Validators.required(formControl);
    }

    return null;
  }

  private createCategorySelect() {
    const keys = Object.keys(Category);
    const translationsKeys = Object.keys(this.translocoService.translateObject('directCosts.categories')).sort();

    keys.forEach((key, index) => {
      this.categories.push({
        key: key,
        name: this.translocoService.translateObject('directCosts.categories.' + translationsKeys[index]),
      });
    });

    this.categories.sort((a, b) => (a.name < b.name ? -1 : 1));
  }

  private createStatusSelect() {
    const keys = Object.keys(Status);
    const translationsKeys = Object.keys(this.translocoService.translateObject('directCosts.statuses')).sort();

    keys.forEach((key, index) => {
      this.statuses.push({
        key: key,
        name: this.translocoService.translateObject('directCosts.statuses.' + translationsKeys[index]),
      });
    });

    this.currentStatus = this.statuses.filter((status) => status.key === 'NonApproved')[0];
  }

  onOpenPanel() {
    this.initForm();
    this.isFormSubmitted = false;
    this.directCostsForm.patchValue(this.currentSelectedDirectCost);
  }

  onClosePanel() {
    this.closeDirectCostsPanel.emit('close');
  }

  onSubmit() {
    this.isFormSubmitted = true;
    if (this.directCostsForm.invalid) {
      return;
    }

    const directCost: DirectCost = {
      id: '',
      category: this.getFormValue('category').key,
      contractId: '8c25fade-1d66-4409-900d-8ce07de33537',
      description: this.getFormValue('description').trim(),
      status: this.getFormValue('status'),
      cost: this.getFormValue('cost'),
      quantity: this.getFormValue('quantity'),
    };

    this.saveDirectCost.emit(directCost);
    this.initForm();
    this.isFormSubmitted = false;
  }

  onStatusChanged(event) {
    this.currentStatus = event;
    this.directCostsForm.get('status').setValue(this.currentStatus.key);
    this.directCostsForm.get('quantity').updateValueAndValidity();
    this.directCostsForm.get('cost').updateValueAndValidity();
  }

  calculateTotal() {
    if (this.quantity != null && this.cost != null) {
      this.calculateTotalCost.emit({ quantity: this.quantity, cost: this.cost });
    }
  }

  onQuantityChanged(event) {
    this.quantity = event.value;
    this.calculateTotal();
  }

  onCostChanged(event) {
    this.cost = event.value;
    this.calculateTotal();
  }

  getFormValue(formControl: string) {
    const value = this.directCostsForm.get(formControl).value;
    return value === 0 || value ? this.directCostsForm.get(formControl).value : '';
  }

  public get status(): typeof Status {
    return Status;
  }

  public get showWarningForRequiredCost() {
    return this.directCostsForm.get('cost').invalid && this.isFormSubmitted;
  }

  public get showWarningForRequiredQuantity() {
    return this.directCostsForm.get('quantity').invalid && this.isFormSubmitted;
  }

  public get showWarningForRequiredCategory() {
    return this.directCostsForm.get('category').invalid && this.isFormSubmitted;
  }

  public get showWarningForRequiredDescription() {
    return this.directCostsForm.get('description').invalid && this.isFormSubmitted;
  }
}
