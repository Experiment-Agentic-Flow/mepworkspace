import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { SelectionOptions, SelectionService } from './selection.service';
import { Store } from '@ngrx/store';
import { UpdateValidSelection } from '../../+state/hangers-initialize.actions';
import { HangersState } from '../../+state/hangers.reducer';
import { from } from 'rxjs';

@Component({
  selector: 'mep-hangers-selection',
  templateUrl: './selection.component.html',
  styleUrls: ['./selection.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SelectionComponent implements OnInit {
  numberOfSelectedElements: number;
  numberOfSelectedSystems: number;
  isSystemSelected: boolean;
  options: SelectionOptions[];

  constructor(
    private readonly selectionService: SelectionService,
    private messageHandler: DotNetRequestMessageService,
    protected store: Store<HangersState>
  ) {
    this.options = this.selectionService.getSelectionOptions();
    this.numberOfSelectedElements = 0;
    this.numberOfSelectedSystems = 0;
    this.isSystemSelected = false;
  }

  ngOnInit() {}

  async sendSelectionMethod(event: any) {
    if (event.selectedItem === null) {
      return;
    }

    from<Promise<any>>(this.messageHandler.sendRequestAsync('OnSelectionCommand', [event.itemData.ID])).subscribe(
      (requestResponse) => {
        if (requestResponse === null) {
          return;
        }

        this.numberOfSelectedElements = requestResponse.result.item1;
        this.numberOfSelectedSystems = requestResponse.result.item2;
        if (this.numberOfSelectedSystems > 0) {
          this.isSystemSelected = true;
        } else {
          this.isSystemSelected = false;
        }

        if (this.numberOfSelectedElements > 0) {
          this.store.dispatch(UpdateValidSelection({ validSelection: true }));
        }
      }
    );
  }
}
