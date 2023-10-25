import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { DxAccordionComponent, DxTemplateDirective } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, ComponentRef, EventEmitter, ViewContainerRef } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { ElectricalToolbeltComponent } from '../tool-belt/electrical-toolbelt.component';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateSegmentComponent } from '../rotate-segment/rotate-segment.component';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import { toolGroupsData } from '../../../../../toolbelt/data-access/src/lib/domain/data/tool-items.data';
import { InitializeHangerSpecifications, InitializeSystemDef, InitializeToolbeltAccordionGroups, ShowSysquePopupAction, setAddFittingModeAction, showAddFittingResultPanelAction } from '../+state/toolbelt.actions';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { SysqueAlertComponent } from '../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';

const initialState = {
  toolItemGroups: toolGroupsData,
};

describe('AppShellComponent', () => {
  let component: AppShellComponent;
  let fixture: ComponentFixture<AppShellComponent>;
  let store: Store<ToolBeltState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AppShellComponent,
        ElectricalToolbeltComponent,
        SwitchWithLabelVComponent,
        ShiftSegmentComponent,
        RotateSegmentComponent,
        DxAccordionComponent,
        DxTemplateDirective,
        SysquePopupAdDirective,
        SysqueAlertComponent
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

      providers: [
        provideMockStore({
          initialState,
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should dispatch InitializeToolbeltAccordionGroups, InitializeSystemDef, and InitializeHangerSpecifications on init', () => {
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(store.dispatch).toHaveBeenCalledWith(InitializeToolbeltAccordionGroups());
    expect(store.dispatch).toHaveBeenCalledWith(InitializeSystemDef());
    expect(store.dispatch).toHaveBeenCalledWith(InitializeHangerSpecifications());
  });

 
   it('OnInit should not resolve resolvePopupVisibility', () => {
    component.resolvePopupVisibility = jest.fn();
    const spy = jest.spyOn(component, 'resolvePopupVisibility');
    component.ngOnInit();
    expect(spy).toHaveBeenCalledTimes(0);
    
  });


  it('OnInit should not resolve resolvePopupVisibility', () => {
    component.adPopupDirective = <SysquePopupAdDirective>{};
    component.adPopupDirective.viewContainerRef = <ViewContainerRef>{};
    component.adPopupDirective.viewContainerRef.clear = jest.fn();
    
    component.adPopupDirective.viewContainerRef.createComponent = jest.fn().mockReturnValue( {instance:{close: new EventEmitter()}} );

    component.resolvePopupVisibility(new SysquePopupConfig())
    expect(component.config).toBeTruthy();
    
  });


  it('should dispatch setAddFittingModeAction and showAddFittingResultPanelAction', () => {
    jest.spyOn(store, 'dispatch');
    component.onDoneClick();
    expect(store.dispatch).toHaveBeenCalledWith(setAddFittingModeAction({mode: false}));
    expect(store.dispatch).toHaveBeenCalledWith(showAddFittingResultPanelAction({mode: false}));
  });
  
})

