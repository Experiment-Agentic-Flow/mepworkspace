import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';

import { SysquePopupAdDirective } from './sysque-popup-adDirective';

import { ToolGroup } from '../models/tool-item-group';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { InitializeHangerSpecifications, InitializeSystemDef, InitializeToolbeltAccordionGroups, ShowSysquePopupAction, setAddFittingModeAction, showAddFittingResultPanelAction } from '../+state/toolbelt.actions';
import { selectAddFittingMode, selectShowAddFittingResultPanel, selectSysquePopup, selectSystemDef, selectToolBeltItems } from '../+state/tool-belt.selector';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import { SystemDef } from '../../../../../toolbelt/data-access/src/lib/domain/system-def';
import{InitializeProjectData} from '../+state/panel-data-actions';
import{selectProjectList} from '../+state/panel-data-selector';
import {ApplyPanelDataState, InitialPanelDataState} from '../+state/panel-data-reducer';

@Component({
  selector: 'hcworkspace-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss'],
})
export class AppShellComponent implements OnInit {
  @ViewChild(SysquePopupAdDirective, { static: true }) adPopupDirective!: SysquePopupAdDirective;
  toolBeltItems$: Observable<ToolGroup[]>;
  addFittingMode$:Observable<boolean>;
  showAddFittingResultPanel$:Observable<boolean>;
  sysDef$: Observable<SystemDef[]>;
  sysDef: SystemDef[] = [];
  sysDefSub: Subscription = new Subscription();
  config: SysquePopupConfig = null;
  key = 'name';
  disabled = false;
  showClearButton = false;
  systemPlaceHolder = 'System';

  constructor(private store: Store<ToolBeltState>,private panelstore : Store<ApplyPanelDataState>, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.store.dispatch(InitializeToolbeltAccordionGroups());
    this.store.dispatch(InitializeSystemDef());
    this.store.dispatch(InitializeHangerSpecifications());
    this.panelstore.dispatch(InitializeProjectData());
    this.toolBeltItems$ = this.store.select(selectToolBeltItems);
    this.sysDef$ = this.store.select(selectSystemDef);
    this.addFittingMode$ = this.store.select(selectAddFittingMode);
    this.showAddFittingResultPanel$ = this.store.select(selectShowAddFittingResultPanel);
    this.store.select(selectSysquePopup).subscribe((comp) => this.resolvePopupVisibility(comp));
    
  }

  resolvePopupVisibility(config: SysquePopupConfig) {
    if (config) {
      this.config = config;
      
      const container = this.adPopupDirective.viewContainerRef;
      container.clear();
      const compRef = container.createComponent(config.component);
      if(compRef){
      compRef.instance['data'] = config.data;
      compRef.instance['dragEnabled'] = config.dragEnabled;
      compRef.instance['height'] = config.height;
      compRef.instance['width'] = config.width;
      compRef.instance['hideOnOutsideClick'] = config.hideOnOutsideClick;
      compRef.instance['showCloseButton'] = config.showCloseButton;
      compRef.instance['componentTitle'] = config.componentTitle;
      compRef.instance['visible'] = config.visible;
      compRef.instance['close'].subscribe(() => {
        this.store.dispatch(ShowSysquePopupAction({ sysquePopupConfig: null }));
      });
    }
  }
}

onDoneClick() {
  this.store.dispatch(setAddFittingModeAction({mode: false}))
  this.store.dispatch(showAddFittingResultPanelAction({mode: false}))
}
}
