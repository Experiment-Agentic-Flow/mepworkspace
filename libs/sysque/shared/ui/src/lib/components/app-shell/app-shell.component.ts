import { Component, OnDestroy, OnInit } from '@angular/core';
import { ToolGroup } from 'libs/sysque/toolbelt/feature/src/lib/models/tool-item-group';
import { Observable, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { InitializeHangerSpecifications, InitializeSystemDef, InitializeToolbeltAccordionGroups } from '../../../../../../../../apps/sysque-electrical/src/app/+state/toolbelt.actions';
import {selectToolBeltItems} from '../../../../../../../../apps/sysque-electrical/src/app/+state/tool-belt.selector'
import { ToolBeltState } from '../../../../../../../../apps/sysque-electrical/src/app/+state/tool-belt.reducer';

@Component({
  selector: 'hcworkspace-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss'],
})
export class AppShellComponent implements OnInit, OnDestroy  {

  toolBeltItems$:Observable<ToolGroup[]>;
  toolBeltItems:ToolGroup[] = [];
  toolBeltItemsSub: Subscription = new Subscription;

  constructor(private store: Store<ToolBeltState>){}
  
  ngOnDestroy(): void {
   this.toolBeltItemsSub.unsubscribe();
  }

  ngOnInit(): void {
    this.store.dispatch(InitializeToolbeltAccordionGroups());
    this.store.dispatch(InitializeSystemDef());
    this.store.dispatch(InitializeHangerSpecifications());
    this.toolBeltItems$ = this.store.select(selectToolBeltItems);
    this.toolBeltItemsSub = this.toolBeltItems$.subscribe(items=>this.toolBeltItems = items)
  }
  
}
