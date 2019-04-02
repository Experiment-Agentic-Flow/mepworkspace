import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade, LaborPayloadModel, LaborRateType } from '@hcworkspace/persist';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
//import { REACTIVE_FORM_DIRECTIVES } from '@angular/forms'

@Component({
  selector: 'mep-blendedrate',
  templateUrl: './blendedrate.component.html',
  styleUrls: ['./blendedrate.component.scss']
})
export class BlendedrateComponent implements OnInit {
  @Input() currencyCode: string;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
  laborAsync = this.closeoutFacade.labor$;
  laborModel: LaborPayloadModel;
  // cost = 0;
  // burden = 0;
  // fringe = 0;
  blendedFormCost: FormGroup;
  blendedFormBurden: FormGroup;
  blendedFormFringe: FormGroup;
  submitted = false
  f;
  g;
  h;
  percentSymbol= '%'
  //{{currencyCode}}{{(laborAsync | async)?.blended.cost.toFixed(2) | number:'1.2-2'}}

  constructor(private closeoutFacade: CloseoutFacade, private formBuilder: FormBuilder) { }

  ngOnInit() {

    this.laborAsync.subscribe(x => {
      this.laborModel = x;  
    });
    this.bindForms();

  }

  //devnote: http://jasonwatmore.com/post/2018/11/07/angular-7-reactive-forms-validation-example
  private bindForms() {
    this.blendedFormCost = this.formBuilder.group({
      cost: [this.currencyCode + this.laborModel.blended.cost.toFixed(2), Validators.required],
    });
    this.blendedFormBurden = this.formBuilder.group({
      burden: [this.laborModel.blended.burden.toFixed(2) + this.percentSymbol, Validators.required],
    });
    
    this.blendedFormFringe = this.formBuilder.group({
      fringe: [this.currencyCode + this.laborModel.blended.fringe.toFixed(2), [Validators.required]],
    });
    this.f = this.blendedFormCost.controls; 
    this.g = this.blendedFormBurden.controls;
    this.h = this.blendedFormFringe.controls;
  }

  saveLaborVals(e) {
    this.submitted = true;
    this.laborModel.rateType = LaborRateType.Blended;
    this.laborModel.blended.cost = parseFloat(this.f.cost.value);
    this.laborModel.blended.burden = parseFloat(this.g.burden.value);
    this.laborModel.blended.fringe = parseFloat(this.h.fringe.value);
    this.saveLabor.emit(this.laborModel);
    this.bindForms();
  }
}