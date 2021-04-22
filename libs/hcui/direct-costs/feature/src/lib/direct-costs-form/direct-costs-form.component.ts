import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Category, Status } from '@hcworkspace/hcui/direct-costs/data-access';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-direct-costs-form',
  templateUrl: './direct-costs-form.component.html',
  styleUrls: ['./direct-costs-form.component.scss'],
})
export class DirectCostsFormComponent implements OnInit {
  directCostsForm: FormGroup;
  categories: { key: string; name: string }[];
  statuses: { key: string; name: string }[];

  quantity: number;
  cost: number;
  total: number;
  isSubmitButtonPressed: boolean;

  @Input() isFormSubmitted;
  @Input() currencySymbol = '$';

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.categories = new Array();
    this.statuses = new Array();
    this.quantity = 0;
    this.cost = 0;
    this.total = 0;
    this.initForm();
  }

  ngOnChanges() {
    this.isSubmitButtonPressed = this.isFormSubmitted;
    if (this.isFormSubmitted) {
      console.log(this.isFormSubmitted);
    }
  }

  onSubmit(): void {
    if (this.directCostsForm.invalid) {
      return;
    }
    // emit close panel event, clear form
    // this.onClosePanel();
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

    let keys = Object.keys(Category);
    let translationsKeys = Object.keys(
      this.translocoService.translateObject('directCosts.directCostsPanel.categories')
    ).sort();

    keys.forEach((key, index) => {
      this.categories.push({
        key: key,
        name: String(
          this.translocoService.translateObject('directCosts.directCostsPanel.categories.' + translationsKeys[index])
        ),
      });
    });

    this.categories.sort((a, b) => (a.name < b.name ? -1 : 1));

    keys = Object.keys(Status);
    translationsKeys = Object.keys(
      this.translocoService.translateObject('directCosts.directCostsPanel.statuses')
    ).sort();

    keys.forEach((key, index) => {
      this.statuses.push({
        key: key,
        name: String(
          this.translocoService.translateObject('directCosts.directCostsPanel.statuses.' + translationsKeys[index])
        ),
      });
    });

    this.directCostsForm.get('status').setValue(this.statuses.filter((status) => status.key === 'NonApproved')[0]);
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
    return this.directCostsForm.get('category').invalid && this.isSubmitButtonPressed;
  }

  public get showWarningForRequiredDescription() {
    return this.directCostsForm.get('description').invalid && this.isSubmitButtonPressed;
  }
}
