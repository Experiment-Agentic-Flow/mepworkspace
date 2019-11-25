import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade, LaborPayloadModel } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-directlabor',
  templateUrl: './directlabor.component.html',
  styleUrls: ['./directlabor.component.scss']
})
export class DirectlaborComponent implements OnInit {
  @Input() currencySymbol$: Observable<string>;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();

  currentRateType: number;
  laborModel: LaborPayloadModel;
  typeOptions: any[] = [
    {name: this.translocoService.translate("closeout.laborTab.averageCrewRate"), value: 1},
    {name: this.translocoService.translate("closeout.laborTab.calculatedCrewRate"), value: 0}
  ];

  constructor(private closeoutFacade: CloseoutFacade, private translocoService: TranslocoService) { }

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
