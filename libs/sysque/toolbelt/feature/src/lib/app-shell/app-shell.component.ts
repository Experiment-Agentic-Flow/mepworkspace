import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { InitializeHangerSpecifications, InitializeSystemDef, InitializeToolbeltAccordionGroups, SelectInfoDialogVisible, ToolBeltState, ToolGroup, selectToolBeltItems } from 'libs/sysque/toolbelt/data-access/src';

@Component({
  selector: 'hcworkspace-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss'],
})
export class AppShellComponent implements OnInit, OnDestroy  {

  toolBeltItems$:Observable<ToolGroup[]>;
  toolBeltItems:ToolGroup[] = [];
  toolBeltItemsSub: Subscription = new Subscription;
  aboutDialogVisibility : boolean;


  data= [{name:"system1"},{name:"system2"}];
  key="name";
  disabled=false;
  showClearButton=false

  constructor(private store: Store<ToolBeltState>){}
  
  ngOnDestroy(): void {
   this.toolBeltItemsSub.unsubscribe();
  }

  ngOnInit(): void {
    this.store.dispatch(InitializeToolbeltAccordionGroups());
    this.store.dispatch(InitializeSystemDef());
    this.store.dispatch(InitializeHangerSpecifications());
    this.toolBeltItems$ = this.store.select(selectToolBeltItems);
    this.toolBeltItemsSub = this.toolBeltItems$.subscribe(items=>this.toolBeltItems = items);
    this.store.select(SelectInfoDialogVisible).subscribe(s=>this.aboutDialogVisibility = s)
  }
  
}
