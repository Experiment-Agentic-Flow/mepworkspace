import { Component, OnInit } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { DistributionRouter } from '../../distribution-router';
import { SelectionOptions, SelectionService } from './selection.service';
import { Store } from '@ngrx/store';
import { UpdateValidSelection } from '../../+state/hangers-initialize.actions';
import { HangersState } from '../../+state/hangers.reducer';

@Component({
  selector: 'mep-hangers-selection',
  templateUrl: './selection.component.html',
  styleUrls: ['./selection.component.scss']
})
export class SelectionComponent implements OnInit {
  numberOfSelectedElements: number;
  numberOfSelectedSystems: number;
  isSystemSelected: boolean;
  options: SelectionOptions[];

  constructor(
    private readonly selectionService: SelectionService,
    private messageHandler: DotNetRequestMessageService,
    private readonly router: DistributionRouter,
    protected store: Store<HangersState>
  ) {
    this.options = selectionService.getSelectionOptions();
    this.numberOfSelectedElements = 0;
    this.numberOfSelectedSystems = 0;
    this.isSystemSelected = false;
  }

  ngOnInit() {
    this.messageHandler.sendRequest('OnResizeCommand', [window.outerWidth, window.outerHeight]);
  }

  sendSelectionMethod(event: any) {
    if (event.selectedItem === null) {
      return;
    }
    
    var requestResponse = this.messageHandler.sendRequest('OnSelectionCommand', [event.itemData.ID]);
    if (requestResponse === null) {
      return;
    }

    this.numberOfSelectedElements = requestResponse.result.item1;
    this.numberOfSelectedSystems = requestResponse.result.item2;
    if(this.numberOfSelectedSystems > 0) {
      this.isSystemSelected = true;
    } else {
      this.isSystemSelected = false;
    }

    if (this.numberOfSelectedElements > 0) {
      this.store.dispatch(UpdateValidSelection({ validSelection: true }));
    }
  }
}
