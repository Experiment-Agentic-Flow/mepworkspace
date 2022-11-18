import {
  Component,
  EventEmitter,
  forwardRef,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { FormControl, FormGroup, NG_VALIDATORS, Validators } from '@angular/forms';
import { DxNumberBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-adder-elevation-pane',
  templateUrl: './adder-elevation-pane.component.html',
  styleUrls: ['./adder-elevation-pane.component.scss'],
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => AdderElevationPaneComponent),
      multi: true,
    },
  ],
})
export class AdderElevationPaneComponent implements OnInit, OnChanges {
  @Input() paneOpen: boolean;
  @Input() adderOrElevationValue: number = 0;
  @Input() adderElevationMode: string;
  @Output() valueSubmitted = new EventEmitter();

  @ViewChild(DxNumberBoxComponent) adderElevationNumberInput: DxNumberBoxComponent;

  adderElevationForm!: FormGroup;

  get adderElevationControl() {
    return this.adderElevationForm.get('adderOrElevationValue');
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes.adderOrElevationValue &&
      ((this.adderElevationMode === 'Elevation' && changes.adderOrElevationValue.currentValue === null) ||
        typeof changes.adderOrElevationValue.currentValue === 'number')
    ) {
      this.adderElevationForm?.patchValue({ adderOrElevationValue: changes.adderOrElevationValue.currentValue });
      this.disableCommitButton(); // ensure adder-elevation pane is opened with commit button disabled
    }

    if (changes.paneOpen?.currentValue) {
      setTimeout(() => {
        this.adderElevationNumberInput.instance.focus();
      }, 10);
    }
  }

  ngOnInit(): void {
    this.createAdderElevationForm();
  }

  createAdderElevationForm(): void {
    const validators = [Validators.required, Validators.minLength(1), Validators.max(9999)];
    if (this.adderElevationMode === 'Adder') {
      validators.push(Validators.min(0.01)); // ensure non-zero positive values
    }
    if (this.adderElevationMode === 'Elevation') {
      validators.push(Validators.min(-9999));
    }

    this.adderElevationForm = new FormGroup({
      adderOrElevationValue: new FormControl(
        this.adderElevationMode === 'Elevation' ? null : this.adderOrElevationValue,
        validators
      ),
    });
  }

  onSubmit() {
    this.valueSubmitted.emit(this.adderElevationControl.value);
  }

  disableCommitButton(): void {
    //To disable the commit button after a value is submitted
    this.adderElevationForm?.setErrors({ incorrect: true });
  }

  onValueChanged(e) {
    this.adderElevationControl.setValue(e.value);
  }
}
