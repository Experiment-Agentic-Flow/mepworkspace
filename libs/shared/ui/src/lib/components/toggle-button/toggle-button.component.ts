import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrls: ['./toggle-button.component.scss'],
})
export class ToggleButtonComponent implements OnInit {
  @Input() isDisabled = false;
  @Input() value: boolean;
  @Input() labelValue: string;
  // @Input() formControlName: string | number | null;
  @Output() toggleClicked = new EventEmitter<boolean>();


  form: FormGroup;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    // this.form = this.formBuilder.group({
    //   [this.formControlName]: [this.value]
    // })

    // this.form = new FormGroup({
    //   [this.formControlName]: new FormControl({value: this.value}),
    // });
  }

  switchValueChanged(event) {
    this.toggleClicked.emit(event.value);
  }
}
