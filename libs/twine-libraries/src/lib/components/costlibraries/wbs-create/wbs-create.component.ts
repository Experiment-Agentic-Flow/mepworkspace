import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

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
