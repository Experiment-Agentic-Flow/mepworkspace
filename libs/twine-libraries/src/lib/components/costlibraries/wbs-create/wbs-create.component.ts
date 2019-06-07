import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';

@Component({
  selector: 'hcworkspace-wbs-create',
  templateUrl: './wbs-create.component.html',
  styleUrls: ['./wbs-create.component.scss']
})
export class WbsCreateComponent implements OnInit {
  public wbsCreateURL: string;
  enableOrDisableButtons: boolean = false;
  enableOrDisableRadioButton: boolean = false;

  nomenclature = {
    wizard1Title: 'CREATE NEW WORK BREAKDOWN STRUCTURE TABLE',
    createFromTemplate: 'Create From Template',
    templatesOfWorkBreakdownStructures: "We've provided some templates of most common types of Work Breakdown Structures to help get you started. ",
    importWBStable: 'Import Existing WBS Table',
    existingWBS: 'Import existing WBS table definitions and edit the Work Breakdown Structures as needed.',
    createyourown: 'Create Your Own',
    controlOfWBS: 'Want complete control of your Work Breakdown Structure? Then his option is for your - define what your hierarchy looks like'
  };

  constructor(
    private router: Router,

  ) {
    this.wbsCreateURL = '/libraries/cost/wbsCreate';

  }

  ngOnInit() {
  }
  cancel() {
    if (this.router.url.match(this.wbsCreateURL)) {
      this.router.navigate(['/libraries']);
    }
  }
  onTabKeyEscape(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.cancel();
    }
  }

  // Creation steps from 1 to 2
  step = 1;

  //Creation Wizard Steps Defined
  get currentStepIsLast(): boolean {
    return this.step === 2;
  }

  get currentStepIsFirst(): boolean {
    return this.step === 1;
  }


}
