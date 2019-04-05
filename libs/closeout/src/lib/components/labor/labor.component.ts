import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CloseoutFacade, LaborPayloadModel, CloseoutService, LaborRateType } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';
 

@Component({
  selector: 'mep-labor',
  templateUrl: './labor.component.html',
  styleUrls: ['./labor.component.css']
})
export class LaborComponent implements OnInit, OnDestroy {

  @Input() currencyCode: string;
  @Output() updateFooterNav: EventEmitter<string> = new EventEmitter();
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
  laborAsync = this.closeoutFacade.labor$;
  directLaborMenuVisible = true;
  crewRateVisible = false;
  alive = true;

  indirectLaborMenuVisible = true;
  indirectLaborVisible = false;

  breakdownLaborMenuVisible = true;
  isLaborLanded:boolean;
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {

    this.closeoutFacade.onShowLaborLanding.pipe( takeWhile(() => this.alive)).subscribe(landedLabor => {
      this.isLaborLanded = landedLabor;
      if (this.isLaborLanded) {
        this.directLaborMenuVisible = true;
        this.indirectLaborMenuVisible = true;
        this.breakdownLaborMenuVisible = true;
        this.crewRateVisible = false;
        this.indirectLaborVisible = false;
  
      }
    });

    //TODO: consider relocating behavior subject in closeoutfacade
    //to avoid import of closeout service here and in smart container
   
  }



  setVisibility(component) {
    switch (component) {
      case 'mep-crewrate':
        {
          this.crewRateVisible = true;
          this.indirectLaborVisible = false;
          this.directLaborMenuVisible = false;
          this.indirectLaborMenuVisible = false;
          this.breakdownLaborMenuVisible = false;
          this.updateFooterNav.emit('mep-crewrate');
          break;
        }
      case 'mep-indirectlabor':
        {
          this.indirectLaborVisible = true;
          this.crewRateVisible = false;
          this.directLaborMenuVisible = false;
          this.indirectLaborMenuVisible = false;
          this.breakdownLaborMenuVisible = false;
          this.updateFooterNav.emit('mep-indirectlabor');
          break;
        }
    }
  }

  onUpdateFooterNav(e) {
    this.updateFooterNav.emit(e);
  }



  onSaveLabor(e: LaborPayloadModel) {
    this.saveLabor.emit(e);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
