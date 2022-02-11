import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-length-count-assembly',
  templateUrl: './length-count-assembly.component.html',
  styleUrls: ['./length-count-assembly.component.scss']
})
export class LengthCountAssemblyComponent implements OnInit {

  set lengthCountForm(value: FormGroup) {
    this._lengthCountForm = value;
  }
  get lengthCountForm(): FormGroup {
    return this._lengthCountForm;
  }
  private _lengthCountForm: FormGroup;
  lengthNumericRepresentation: number;
  countNumericRepresentation: number;
  
  constructor(private formBuilder: FormBuilder) { }

  ngOnInit(): void {
    this.lengthCountForm = this.formBuilder.group({
      length: [
        this.lengthNumericRepresentation,
        [Validators.min(-9999999999.999), Validators.max(9999999999.999)],
      ],
      count: [
        this.countNumericRepresentation,
        [Validators.min(-9999999999.999), Validators.max(9999999999.999)],
      ],
    });
  }

}
