import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade, LaborPayloadModel } from '@hcworkspace/persist';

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

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    // const labor =  this.laborAsync;
    //  // const test = this.laborTotals;
    //  this.closeoutFacade.labor$.subscribe((data) => {
    //    const varData = data;
    //  });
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

  onUpdateFooterNav(e){
    this.updateFooterNav.emit(e);
    }

  

  onSaveLabor(e: LaborPayloadModel) {
    this.saveLabor.emit(e);
  }
}
