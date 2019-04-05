import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade, LaborPayloadModel, CloseoutService, LaborRateType } from '@hcworkspace/persist';
 

@Component({
  selector: 'mep-labor',
  templateUrl: './labor.component.html',
  styleUrls: ['./labor.component.css']
})
export class LaborComponent implements OnInit {

  @Input() currencyCode: string;
  @Output() updateFooterNav: EventEmitter<string> = new EventEmitter();
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
  laborAsync = this.closeoutFacade.labor$;
  directLaborMenuVisible = true;
  crewRateVisible = false;

  indirectLaborMenuVisible = true;
  indirectLaborVisible = false;

  breakdownLaborMenuVisible = true;
  isLaborLanded:boolean;
  showDirectLaborTotal: boolean;

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.closeoutFacade.DirectLaborTotalsShow(true);
    this.closeoutFacade.onShowLaborLanding.subscribe(landedLabor => {
      this.isLaborLanded = landedLabor;
      if (this.isLaborLanded) {
        this.directLaborMenuVisible = true;
        this.indirectLaborMenuVisible = true;
        this.breakdownLaborMenuVisible = true;
        this.crewRateVisible = false;
        this.indirectLaborVisible = false;
  
      }
    });
    this.checkShowIndirectLaborTotals();

  
   
  }
  checkShowIndirectLaborTotals(){
    this.closeoutFacade.onShowDirectLaborTotals.subscribe(showDirectLabTots => {
      this.showDirectLaborTotal = showDirectLabTots;
    });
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
}
