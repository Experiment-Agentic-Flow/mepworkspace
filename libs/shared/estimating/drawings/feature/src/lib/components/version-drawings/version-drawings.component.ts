import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-version-drawings',
  templateUrl: './version-drawings.component.html',
  styleUrls: ['./version-drawings.component.scss'],
})
export class VersionDrawingsComponent {
  @Output() close = new EventEmitter();
  @Output() resize = new EventEmitter<boolean>();

  workFlowStep = 0;
  drawingsSelectedQuantity: string;

  constructor() {
    //NOTE: TODO Placeholder for the selected number of drawings
    this.drawingsSelectedQuantity = "10";
  }

  cancelClicked() {
    this.close.emit();
  }

  continueClicked() {
    this.workFlowStep = 1;
    this.resize.emit(true);
  }

  copyAnnotationsClicked() {
    this.workFlowStep = 2;
  }

  get showContinueButton(): boolean {
    return this.workFlowStep === 0;
  }

  get showLinkInstructions(): boolean {
    return this.workFlowStep === 1;
  }

  get showSelectInstructions(): boolean {
    return this.workFlowStep === 0;
  }

  get showCopyAnnotationsButton(): boolean {
    return this.workFlowStep === 1;
  }
}
