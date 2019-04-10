import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CloseoutFacade, LaborPayloadModel, LaborRateType } from '@hcworkspace/persist';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-blendedrate',
  templateUrl: './blendedrate.component.html',
  styleUrls: ['./blendedrate.component.scss']
})
export class BlendedrateComponent implements OnInit, OnDestroy {
  @Input() currencyCode: string;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
  laborAsync = this.closeoutFacade.labor$;
  laborModel: LaborPayloadModel;

  blendedFormCost: FormGroup;
  blendedFormBurden: FormGroup;
  blendedFormFringe: FormGroup;
  submitted = false;
  invalidCost = false;
  invalidBurden = false;
  invalidFringe = false;
  f;
  g;
  h;
  percentSymbol = '%'
  popupVisible = false;
  modalTitle: string;
  alive = true;

  disabledOpacity = {'opacity': '0.5'};
  enabledOpacity = {'opacity': '1.0'};
  currentOpacity;


  constructor(private closeoutFacade: CloseoutFacade, private formBuilder: FormBuilder) { }

  ngOnInit() {

    //devnote: https://stackblitz.com/edit/angular-jd3fka?file=src%2Fapp%2Ftwo-digit-decima-number.directive.ts

    this.laborAsync.pipe( takeWhile(() => this.alive)).subscribe(x => {
      this.laborModel = x;
    });
    this.bindForms();

    this.rateTypeListener();

  }

  private rateTypeListener() {
    this.closeoutFacade.labor$.pipe( takeWhile(() => this.alive ) ).subscribe(data => {
      if (data.rateType === LaborRateType.Blended) {
        this.enable();
        this.currentOpacity = this.enabledOpacity;
      }
      else {
        this.modalTitle = 'Switch to Blended Rate?';
        this.blendedFormCost.reset();
        this.blendedFormBurden.reset();
        this.blendedFormFringe.reset();
        this.blendedFormCost.patchValue({cost: 0});
        this.blendedFormBurden.patchValue({burden: 0});
        this.blendedFormFringe.patchValue({fringe: 0});
        this.disable();
        this.currentOpacity = this.disabledOpacity;
      }
    });
  }

  //devnote: http://jasonwatmore.com/post/2018/11/07/angular-7-reactive-forms-validation-example
  private bindForms() {
  
    // this.blendedFormCost = this.formBuilder.group({
    //   cost: [this.laborModel.blended.cost.toFixed(2), Validators.pattern("/^[0-9]+(\.[0-9]{1,2})?$/")],
    // });
    // this.blendedFormBurden = this.formBuilder.group({
    //   burden: [this.laborModel.blended.burden.toFixed(3), Validators.pattern("/^[0-9]+(\.[0-9]{1,3})?$/")],
    // });

    // this.blendedFormFringe = this.formBuilder.group({
    //   fringe: [this.laborModel.blended.fringe.toFixed(2),  Validators.pattern("/^[0-9]+(\.[0-9]{1,2})?$/")],
    // });

    this.blendedFormCost = this.formBuilder.group({
      cost: [this.laborModel.blended.cost.toFixed(2)]
    });
    this.blendedFormBurden = this.formBuilder.group({
      burden: [this.laborModel.blended.burden.toFixed(3)]
    });

    this.blendedFormFringe = this.formBuilder.group({
      fringe: [this.laborModel.blended.fringe.toFixed(2)]
    });
    this.f = this.blendedFormCost.controls;
    this.g = this.blendedFormBurden.controls;
    this.h = this.blendedFormFringe.controls;
  }

  private disable() {
    // this.blendedFormCost.disable();
    // this.blendedFormBurden.disable();
    // this.blendedFormFringe.disable();
    this.currentOpacity = this.disabledOpacity;
  }

  private enable() {
    // this.blendedFormCost.enable();
    // this.blendedFormBurden.enable();
    // this.blendedFormFringe.enable();
    this.currentOpacity = this.enabledOpacity;
  }

  saveLaborVals(e) {
    this.submitted = true;
    this.invalidCost = false;
    this.invalidBurden = false;
    this.invalidFringe = false;

    // stop here if form is invalid
    if (this.blendedFormCost.invalid) {
      this.invalidCost = true;
      return;
    }

    if (this.blendedFormBurden.invalid) {
      this.invalidBurden = true;
      return;
    }

    if (this.blendedFormFringe.invalid) {
      this.invalidFringe = true;
      return;
    }

    this.laborModel.rateType = LaborRateType.Blended;
    this.laborModel.blended.cost = parseFloat(this.f.cost.value);
    this.laborModel.blended.burden = parseFloat(this.g.burden.value);
    this.laborModel.blended.fringe = parseFloat(this.h.fringe.value);
    this.saveLabor.emit(this.laborModel);
    this.bindForms();
  }


  activate() {
    if (this.laborModel.rateType === LaborRateType.Crew) {
      this.popupVisible = true;
    }
  }

  fetchOpacity() {
    return this.currentOpacity;
  }

  cancelRateSwitch(e) {
    this.popupVisible = false;
  }

  switchLaborRate(e) {
    this.popupVisible = false;
    this.laborModel.rateType = LaborRateType.Blended;
    this.saveLabor.emit(this.laborModel);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}