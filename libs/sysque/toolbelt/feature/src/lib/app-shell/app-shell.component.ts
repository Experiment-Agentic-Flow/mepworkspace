import { Component, ComponentFactory, ComponentFactoryResolver, Injector, OnDestroy, OnInit, Renderer2, ViewChild, ViewContainerRef, reflectComponentType } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { InitializeHangerSpecifications, InitializeSystemDef, InitializeToolbeltAccordionGroups, SelectSysquePopup, SelectSystemDef, ShowSysquePopupAction, SystemDef, ToolBeltState, ToolGroup, selectToolBeltItems } from 'libs/sysque/toolbelt/data-access/src';

import { SysquePopupAdDirective } from './sysque-popup-adDirective';

@Component({
  selector: 'hcworkspace-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss'],
})
export class AppShellComponent implements OnInit  {
  @ViewChild(SysquePopupAdDirective, {static:true}) adPopupDirective!: SysquePopupAdDirective;
  toolBeltItems$:Observable<ToolGroup[]>;

  sysDef$:Observable<SystemDef[]>;
  sysDef:SystemDef[] = [];
  sysDefSub: Subscription = new Subscription;

  key="name";
  disabled=false;
  showClearButton=false;
  systemPlaceHolder= "System";

  constructor(private store: Store<ToolBeltState>) {}
  


  ngOnInit(): void {
    this.store.dispatch(InitializeToolbeltAccordionGroups());
    this.store.dispatch(InitializeSystemDef());
    this.store.dispatch(InitializeHangerSpecifications());
    this.toolBeltItems$ = this.store.select(selectToolBeltItems);
    this.sysDef$ = this.store.select(SelectSystemDef)
    this.store.select(SelectSysquePopup).subscribe(comp =>this.resolvePopupVisibility(comp))

  }

  resolvePopupVisibility(comp: any){
    if(comp){
      const container = this.adPopupDirective.viewContainerRef;
      container.clear();
      const compRef =  container.createComponent(comp);
      compRef.instance['visible'] = true;

  }}
  
}
