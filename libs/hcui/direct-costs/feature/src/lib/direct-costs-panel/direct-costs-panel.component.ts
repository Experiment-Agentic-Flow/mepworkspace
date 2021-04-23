import { Component, EventEmitter, Input, OnInit, Output, OnChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Category, DirectCost, Status } from '@hcworkspace/hcui/direct-costs/data-access';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-direct-costs-panel',
  templateUrl: './direct-costs-panel.component.html',
  styleUrls: ['./direct-costs-panel.component.scss'],
})
export class DirectCostsPanelComponent implements OnInit {
  @Input() isPanelOpened: boolean;
  @Input() currencySymbol = '$';
  @Input('selectedDirectCost') set selectedDirectCost(value: DirectCost) {
    this.currentSelectedDirectCost = value;

    if (this.isPanelOpened) {
      this.onOpenPanel();
    }
  }
  @Output() closeDirectCostsPanel = new EventEmitter<any>();

  directCostsForm: FormGroup;
  categories: { key: string; name: string }[];
  statuses: { key: string; name: string }[];
  quantity: number;
  cost: number;
  total: number;
  isFormSubmitted: boolean;
  private currentSelectedDirectCost: DirectCost;

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.categories = new Array();
    this.statuses = new Array();
    this.quantity = 0;
    this.cost = 0;
    this.total = 0;
    this.initForm();
  }

  initForm() {
    this.directCostsForm = this.formBuilder.group({
      category: [null, Validators.required],
      description: ['', Validators.required],
      status: '',
      quantity: null,
      cost: null,
      total: null,
    });

    this.createCategorySelect();
    this.createStatusSelect();
  }

  createCategorySelect() {
    let keys = Object.keys(Category);
    let translationsKeys = Object.keys(
      this.translocoService.translateObject('directCosts.categories')
    ).sort();

    keys.forEach((key, index) => {
      this.categories.push({
        key: key,
        name: this.translocoService.translateObject(
          'directCosts.categories.' + translationsKeys[index]
        ),
      });
    });

    this.categories.sort((a, b) => (a.name < b.name ? -1 : 1));
  }

  createStatusSelect() {
    let keys = Object.keys(Status);
    let translationsKeys = Object.keys(
      this.translocoService.translateObject('directCosts.statuses')
    ).sort();

    keys.forEach((key, index) => {
      this.statuses.push({
        key: key,
        name: this.translocoService.translateObject('directCosts.statuses.' + translationsKeys[index]),
      });
    });

    this.directCostsForm.get('status').setValue(this.statuses.filter((status) => status.key === 'NonApproved')[0]);
  }

  onOpenPanel() {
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
    this.onClosePanel();
  }

  onCategoryChanged(event) {
    this.directCostsForm.get('category').setValue(event);
  }

  onStatusChanged(event) {
    this.directCostsForm.get('status').setValue(event);
  }

  calculateTotal() {
    if (this.quantity && this.cost) {
      this.total = this.quantity * this.cost;
    } else {
      this.total = null;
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

  public get showWarningForRequiredCategory() {
    return this.directCostsForm.get('category').invalid && this.isFormSubmitted;
  }

  public get showWarningForRequiredDescription() {
    return this.directCostsForm.get('description').invalid && this.isFormSubmitted;
  }
}
