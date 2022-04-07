import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-calibrate-drawing-pane',
  templateUrl: './calibrate-drawing-pane.component.html',
  styleUrls: ['./calibrate-drawing-pane.component.scss']
})
export class CalibrateDrawingPaneComponent implements OnInit, OnChanges {

  paneForm: FormGroup;
  paneInputAsNumber: number;

  @Input() titleText: string;
  @Input() messageText: string;
  @Input() inputLabelText: string;
  @Input() inputPlaceholderText: string;
  @Input() cancelText: string;
  @Input() submitText: string;
  @Input() isInputRequired: boolean;
  @Input() disableSubmit: boolean;

  @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSubmit: EventEmitter<any> = new EventEmitter<any>();
  @Output() inputChanged: EventEmitter<any> = new EventEmitter<any>();

  isSubmitDisabled = false;

  constructor(private formBuilder: FormBuilder) { }

  ngOnInit() {
    if(this.isInputRequired || this.disableSubmit) {
      this.isSubmitDisabled = true;
    }

    this.paneForm = this.formBuilder.group({
      paneInput: [this.paneInputAsNumber, [Validators.min(0.001), Validators.max(9999999999.999), Validators.pattern('\d+([.]\d+)?')]]
    });

  }

  public ngOnChanges(changes: SimpleChanges){
    if(this.isInputRequired && !this.disableSubmit) {
      this.isSubmitDisabled = !!(this.paneInputAsNumber < 1 || this.paneInput.errors);
    }
  }

  public get paneInput() {
    return this.paneForm.get('paneInput') || undefined;
  }

  cancel = ($event) => this.onCancel.emit($event);
  submit = ($event) => this.onSubmit.emit($event);

  clearPaneInput() {
    this.paneForm.reset();
    this.inputChanged.emit(this.paneInputAsNumber);
    this.onInputReset();
  }

  onInputReset() {
    if(this.isInputRequired && !this.disableSubmit) {
      if(this.paneInputAsNumber < 1 || this.paneInput.errors) {
        this.isSubmitDisabled = true;
      }
      else {
        this.isSubmitDisabled = false;
      }
    }
  }

  onInputChanged($event) {
    if(this.isInputRequired && !this.disableSubmit) {
      if($event.target.value.length == 0 || !$event.target.validity.valid) {
        this.isSubmitDisabled = true;
      }
      else {
        this.isSubmitDisabled = false;
      }
    }
    this.inputChanged.emit($event.target.value);
  }
}
