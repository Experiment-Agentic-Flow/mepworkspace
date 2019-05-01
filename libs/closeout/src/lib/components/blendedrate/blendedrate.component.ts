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
  percentSymbol = '%'
  popupVisible = false;
  modalTitle: string;
  alive = true;

  disabledOpacity = {'opacity': '0.5'};
  enabledOpacity = {'opacity': '1.0'};
  currentOpacity;


  constructor(private closeoutFacade: CloseoutFacade, private formBuilder: FormBuilder) { }

  ngOnInit() {
    this.laborAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.laborModel = x;
    });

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
        this.laborModel.blended.cost = 0.00;
        this.laborModel.blended.fringe = 0.00;
        this.laborModel.blended.burden = 0.000;
        this.disable();
        this.currentOpacity = this.disabledOpacity;
      }
    });
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }

  private disable() {
    this.currentOpacity = this.disabledOpacity;
  }

  private enable() {
    this.currentOpacity = this.enabledOpacity;
  }

 
  onDataChange(e) {
    this.saveLabor.emit(this.laborModel);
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