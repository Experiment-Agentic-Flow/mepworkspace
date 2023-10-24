import { Component, Input } from '@angular/core';
import { ControlValueAccessor, FormGroup, Validator } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormOptions } from '@ngx-formly/core';
import { CustomNumberInput } from '../../models/custom-number-input';
import { FieldsService } from '../../services/fields.service';

@Component({
  selector: 'mep-dynamic-form',
  templateUrl: './mep-dynamic-form.component.html',
  styleUrls: ['./mep-dynamic-form.component.scss'],
  providers: [FieldsService],
})
export class MepDynamicFormComponent {
  @Input() form : FormGroup;
  fields: FormlyFieldConfig[] = [];
  model: any = {};

  constructor(private fieldsService: FieldsService) {
    this.fields = this.fieldsService.getFields();
  }

  formModel = {};
  options: FormlyFormOptions = {
    formState: {
      customState: false,
    },
  };
}
