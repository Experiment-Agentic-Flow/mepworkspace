import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { Status } from './../../../../../shared/ui/src/lib/models/status';
import { Category } from './../../../../../shared/ui/src/lib/models/category';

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

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.categories = new Array();
    this.statuses = new Array();
    this.quantity = 0;
    this.cost = 0;
    this.total = 0;
    this.initForm();
  }

  ngOnChanges() {}

  onSubmit() {}

  initForm() {
    this.directCostsForm = this.formBuilder.group({
      category: null,
      description: '',
      status: '',
      quantity: 0,
      cost: 0,
      total: 0,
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
    this.total = this.quantity * this.cost;
  }

  onQuantityChanged(event) {
    this.quantity = event.value;
    this.calculateTotal();
  }

  onCostChanged(event) {
    this.cost = event.value;
    this.calculateTotal();
  }
}
