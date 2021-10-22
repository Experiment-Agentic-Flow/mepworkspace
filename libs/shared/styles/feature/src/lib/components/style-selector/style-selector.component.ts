import { Component, OnDestroy, OnInit } from '@angular/core';
import { Style } from '@hcworkspace/data-models/estimate-models';
import { StylesFacade} from '@hcworkspace/shared/styles/data-access';
import { takeWhile} from 'rxjs/operators';

@Component({
  selector: 'mep-style-selector',
  templateUrl: './style-selector.component.html',
  styleUrls: ['./style-selector.component.scss'],
})
export class StyleSelectorComponent implements OnInit, OnDestroy{
  isAlive = true;
  _selectedStyleId: string;
  manageStylesText = 'Manage Styles';

  constructor(public stylesFacade: StylesFacade) {}

  public ngOnInit(): void{
    this.stylesFacade.activeStyleId$.pipe(takeWhile(_ => this.isAlive))
        .subscribe( activeStyleId => this._selectedStyleId = activeStyleId);
  }

  public onStyleSelectionChanged(style: Style){
    this.stylesFacade.setActiveStyle(style.id);
  }

  public ngOnDestroy(): void{
    this.isAlive = false;
  }


}
