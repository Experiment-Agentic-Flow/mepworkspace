import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-calibrate-drawing-pane',
  templateUrl: './calibrate-drawing-pane.component.html',
  styleUrls: ['./calibrate-drawing-pane.component.scss']
})
export class CalibrateDrawingPaneComponent implements OnInit {

  paneForm: FormGroup;
  paneInputAsNumber: number;

  @Input() titleText: string;
  @Input() messageText: string;
  @Input() inputLabelText: string;
  @Input() inputPlaceholderText: string;
  @Input() secondaryButtonText: string;
  @Input() primaryButtonText: string;
  @Input() isInputRequired: boolean;
  @Input() disablePrimaryButton: boolean;

  @Output() secondaryButtonClicked: EventEmitter<any> = new EventEmitter<any>();
  @Output() primaryButtonClicked: EventEmitter<any> = new EventEmitter<any>();
  @Output() inputChanged: EventEmitter<any> = new EventEmitter<any>();

  isPrimaryButtonDisabled = false;

  constructor(private formBuilder: FormBuilder) { }

  ngOnInit() {
    if(this.isInputRequired || this.disablePrimaryButton) {
      this.isPrimaryButtonDisabled = true;
    }

    this.paneForm = this.formBuilder.group({
      paneInput: [this.paneInputAsNumber, [Validators.min(0.001), Validators.max(9999999999.999), Validators.pattern('\d+([.]\d+)?')]]
    });
  }

  public get paneInput() {
    return this.paneForm.get('paneInput') || undefined;
  }

  onSecondaryButtonClicked($event) {
    this.secondaryButtonClicked.emit($event);
  }

  onPrimaryButtonClicked($event) {
    this.primaryButtonClicked.emit($event);
  }

  clearPaneInput() {
    this.paneForm.reset();
    this.inputChanged.emit(this.paneInputAsNumber);
    this.onInputReset();
  }

  onInputReset() {
    if(this.isInputRequired && !this.disablePrimaryButton) {
      if(this.paneInputAsNumber < 1 || this.paneInput.errors) {
        this.isPrimaryButtonDisabled = true;
      }
      else {
        this.isPrimaryButtonDisabled = false;
      }
    }
  }

  onInputChanged($event) {
    if(this.isInputRequired && !this.disablePrimaryButton) {
      if($event.target.value.length == 0 || !$event.target.validity.valid) {
        this.isPrimaryButtonDisabled = true;
      }
      else {
        this.isPrimaryButtonDisabled = false;
      }
    }
    this.inputChanged.emit($event.target.value);
  }

}
