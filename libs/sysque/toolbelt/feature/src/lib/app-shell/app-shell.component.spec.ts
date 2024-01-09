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
import { InitializeHangerSpecifications, InitializeRootPath, InitializeSystemInfo, InitializeToolbeltAccordionGroups } from '../+state/toolbelt.actions';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { SysqueAlertComponent } from '../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';

const initialState = {
  toolItemGroups: toolGroupsData,
};

describe('AppShellComponent', () => {
  let component: AppShellComponent;
  let fixture: ComponentFixture<AppShellComponent>;
  let store: Store<ToolBeltState>;
  let localStorageService: LocalStorageService;
  let facade: IToolbeltFacade;
  facade = {} as IToolbeltFacade;
  facade.sendPopupRoutingAction = jest.fn();
  facade.sendRequest = jest.fn();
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
        LocalStorageService,
        { provide: TOOLBELT_FACADE_TOKEN, useValue: facade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    localStorageService = TestBed.inject(LocalStorageService);
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should dispatch InitializeToolbeltAccordionGroups, InitializeSystemDef,InitializeRootPath, and InitializeHangerSpecifications on init', () => {
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(store.dispatch).toHaveBeenCalledWith(InitializeToolbeltAccordionGroups());
    expect(store.dispatch).toHaveBeenCalledWith(InitializeSystemInfo());
    expect(store.dispatch).toHaveBeenCalledWith(InitializeHangerSpecifications());
    expect(store.dispatch).toHaveBeenCalledWith(InitializeRootPath());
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

  it('should handle storage event for PlaceCouplingResponse', () => {
    component.localStorageService.updateStorage('msgContent', 'Please select at least one CableTray.');
    component.handleStorageEvent();
    expect(component.msgPopupContent).toEqual('Please select at least one CableTray.');
  });
  
})

