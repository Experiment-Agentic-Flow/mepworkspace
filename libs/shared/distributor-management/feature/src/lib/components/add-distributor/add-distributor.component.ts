import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-add-distributor',
  templateUrl: './add-distributor.component.html',
  styleUrls: ['./add-distributor.component.scss'],
})
export class AddDistributorComponent implements OnInit {
  searchCriteriaForm: FormGroup;
  distances = ['1 mile', '5 miles', '10 miles', '15 miles', 'over 20 miles'];
  industries = ['Electrical', 'Mechanical', 'Plumbing', 'H&V'];

  get zipCodeControl() {
    return this.searchCriteriaForm?.get('zipCodeFormControl');
  }

  get distanceControl() {
    return this.searchCriteriaForm?.get('distanceFormControl');
  }

  get industryControl() {
    return this.searchCriteriaForm?.get('industryFormControl');
  }

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.searchCriteriaForm = this.formBuilder.group({
      zipCodeFormControl: new FormControl(null, []),
      distanceFormControl: new FormControl(null, []),
      industryFormControl: new FormControl(null, []),
    });
  }

  onFormSubmit() {
  }
}
