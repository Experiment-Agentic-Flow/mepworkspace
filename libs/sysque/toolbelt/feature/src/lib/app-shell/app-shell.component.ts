import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';

import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import {
  InitializeHangerSpecifications,
  InitializeSystemDef,
  InitializeToolbeltAccordionGroups,
  ShowSysquePopupAction,
  SystemDef,
  ToolBeltState,
  selectSysquePopup,
  selectSystemDef,
  selectToolBeltItems,
} from '@hcworkspace/sysque/toolbelt/data-access';
import { ToolGroup } from '../models/tool-item-group';
import { SysquePopupConfig } from '../models/sysque-popup-config';

@Component({
  selector: 'hcworkspace-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss'],
})
export class AppShellComponent implements OnInit {
  @ViewChild(SysquePopupAdDirective, { static: true }) adPopupDirective!: SysquePopupAdDirective;
  toolBeltItems$: Observable<ToolGroup[]>;

  sysDef$: Observable<SystemDef[]>;
  sysDef: SystemDef[] = [];
  sysDefSub: Subscription = new Subscription();

  key = 'name';
  disabled = false;
  showClearButton = false;
  systemPlaceHolder = 'System';

  constructor(private store: Store<ToolBeltState>) {}

  ngOnInit(): void {
    this.store.dispatch(InitializeToolbeltAccordionGroups());
    this.store.dispatch(InitializeSystemDef());
    this.store.dispatch(InitializeHangerSpecifications());
    this.toolBeltItems$ = this.store.select(selectToolBeltItems);
    this.sysDef$ = this.store.select(selectSystemDef);
    this.store.select(selectSysquePopup).subscribe((comp) => this.resolvePopupVisibility(comp));
  }

  resolvePopupVisibility(config: SysquePopupConfig) {
    if (config) {
      const container = this.adPopupDirective.viewContainerRef;
      container.clear();
      const compRef = container.createComponent(config.component);
      compRef.instance['data'] = config.data;
      compRef.instance['dragEnabled'] = config.dragEnabled;
      compRef.instance['height'] = config.height;
      compRef.instance['width'] = config.width;
      compRef.instance['hideOnOutsideClick'] = config.hideOnOutsideClick;
      compRef.instance['showCloseButton'] = config.showCloseButton;
      compRef.instance['title'] = config.title;
      compRef.instance['visible'] = config.visible;
      compRef.instance['visible'] = true;
      compRef.instance['close'].subscribe(() => {
        this.store.dispatch(ShowSysquePopupAction({ sysquePopupConfig: null }));
      });
    }
  }
}
