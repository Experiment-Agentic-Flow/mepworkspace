import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { EstimatesFacade, CloseoutFacade, LaborPayloadModel, LaborRateType } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
  selector: 'mep-directlabor',
  templateUrl: './directlabor.component.html',
  styleUrls: ['./directlabor.component.scss']
})
export class DirectlaborComponent implements OnInit {
  @Input() currencyCode: string;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
  
  currentRateType: number;
  laborModel: LaborPayloadModel;
  typeOptions: any[] = [
    {name: 'Average crew rate', value: 1}, 
    {name: 'Calculated crew rate', value: 0}
  ];

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.closeoutFacade.labor$.subscribe(data => {
      this.laborModel = _.cloneDeep(data);
    });
  }

  switchLaborRate(e) {
    this.saveLabor.emit(this.laborModel);
  }

  onSaveLabor(e) {
    this.saveLabor.emit(e);
  }
}
