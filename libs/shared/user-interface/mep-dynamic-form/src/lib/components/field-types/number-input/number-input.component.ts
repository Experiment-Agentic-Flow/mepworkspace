import { Component } from '@angular/core';
import { FieldType, FieldTypeConfig } from '@ngx-formly/core';

@Component({
  selector: 'mep-dynamic-number-input',
  templateUrl: './number-input.component.html',
  styleUrls: ['./number-input.component.scss']
})
export class CustomNumberInputFieldTypeComponent extends FieldType<FieldTypeConfig> {
  get inputType() {
    return this.props.type || 'text';
  }

  ngOnInit() {
    //Example: accessing methods on the forms controls
    //this.form.controls[this.props.linkedField].valueChanges
  }
}
