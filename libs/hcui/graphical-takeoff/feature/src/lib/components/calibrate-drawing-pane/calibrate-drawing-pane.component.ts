import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-calibrate-drawing-pane',
  templateUrl: './calibrate-drawing-pane.component.html',
  styleUrls: ['./calibrate-drawing-pane.component.scss']
})
export class CalibrateDrawingPaneComponent implements OnInit {

  @Input() titleText: string;
  @Input() messageText: string;
  @Input() inputLabelText: string;
  @Input() inputPlaceholderText: string;
  @Input() secondaryButtonText: string;
  @Input() primaryButtonText: string;
  @Input() isInputRequired: boolean;

  @Output() secondaryButtonClicked: EventEmitter<any> = new EventEmitter<any>();
  @Output() primaryButtonClicked: EventEmitter<any> = new EventEmitter<any>();

  isPrimaryButtonDisabled = false;

  constructor() { }

  ngOnInit() {
    if(this.isInputRequired) {
      this.isPrimaryButtonDisabled = true;
    }
  }

  onSecondaryButtonClicked($event) {
    this.secondaryButtonClicked.emit($event);
  }

  onPrimaryButtonClicked($event) {
    this.primaryButtonClicked.emit($event);
  }

  onInputChanged($event) {
    if(this.isInputRequired) {
      if($event.target.value.length == 0) {
        this.isPrimaryButtonDisabled = true;
      }
      else {
        this.isPrimaryButtonDisabled = false;
      }
    }
  }

}
