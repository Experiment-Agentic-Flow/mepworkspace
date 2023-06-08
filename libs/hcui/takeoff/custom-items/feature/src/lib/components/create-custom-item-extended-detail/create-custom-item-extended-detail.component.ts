import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-create-custom-item-extended-detail',
  templateUrl: './create-custom-item-extended-detail.component.html',
  styleUrls: ['./create-custom-item-extended-detail.component.scss'],
})
export class CreateCustomItemExtendedDetailComponent implements OnInit {
  @Input() takeoffForm: FormGroup;
  constructor() {}

  ngOnInit(): void {

  }
}
