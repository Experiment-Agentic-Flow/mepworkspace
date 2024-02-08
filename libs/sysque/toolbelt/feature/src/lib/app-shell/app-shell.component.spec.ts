import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { DxAccordionComponent, DxTemplateDirective } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, ViewContainerRef } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { ElectricalToolbeltComponent } from '../tool-belt/electrical-toolbelt.component';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateSegmentComponent } from '../rotate-segment/rotate-segment.component';
import { toolGroupsData } from '../../../../../toolbelt/data-access/src/lib/domain/data/tool-items.data';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { SysqueAlertComponent } from '../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { AppShellFacade } from '../+state/app-shell/app-shell-facade';
import { APP_SHELL_FACADE_TOKEN } from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/app-shell-facade-interface';
import { of } from 'rxjs';
import { GlobalConstants } from '../constants/global-constants';

const initialState = {
  toolItemGroups: toolGroupsData,
};

describe('AppShellComponent', () => {
  let component: AppShellComponent;
  let fixture: ComponentFixture<AppShellComponent>;
  let appShellFacade = <AppShellFacade>{};
  let facade: IToolbeltFacade;
  facade = {} as IToolbeltFacade;
  facade.sendPopupRoutingAction = jest.fn();
  facade.sendRequest = jest.fn();
  facade.getProcessStatus = jest.fn();
  facade.selectProcessFitting = jest.fn().mockReturnValue(of({ value: false }));
  facade.getLocalStorage = jest.fn().mockReturnValue(of({}));
  facade.updateLocalStorage = jest.fn();
  facade.updateOnlyFitting = jest.fn();
  facade.selectOnlyUpdatedFitting = jest.fn().mockReturnValue(of({ value: true }));
  appShellFacade.updateStorage = jest.fn();
  appShellFacade.initializeData = jest.fn();
  appShellFacade.selectToolBeltItems = jest.fn().mockReturnValue(of([]));
  appShellFacade.selectSystemInfo = jest.fn().mockReturnValue(of([]));
  appShellFacade.selectAddFittingMode = jest.fn().mockReturnValue(of([]));
  appShellFacade.selectShowAddFittingResultPanel = jest.fn().mockReturnValue(of([]));
  appShellFacade.selectSysquePopup = jest.fn().mockReturnValue(of([]));
  appShellFacade.getStorage = jest.fn().mockReturnValue('Please select at least one CableTray.');
  appShellFacade.onDoneAction = jest.fn();
  appShellFacade.dispatchShowSysquePopupAction = jest.fn();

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
        SysqueAlertComponent,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

      providers: [
        provideMockStore({
          initialState,
        }),
        LocalStorageService,
        { provide: TOOLBELT_FACADE_TOKEN, useValue: facade },
        { provide: APP_SHELL_FACADE_TOKEN, useValue: appShellFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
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

  it('should dispatch Initialize Data', () => {
    const spy = jest.spyOn(component.facade, 'initializeData');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(component.toolBeltItems$).toBeTruthy();
    expect(component.selectSysquePopup$).toBeTruthy();
  });

  it('OnInit should  resolve resolvePopupVisibility', () => {
    component.resolvePopupVisibility = jest.fn();
    const spy = jest.spyOn(component, 'resolvePopupVisibility');
    component.ngOnInit();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('OnInit should not resolve resolvePopupVisibility', () => {
    component.adPopupDirective = <SysquePopupAdDirective>{};
    component.adPopupDirective.viewContainerRef = <ViewContainerRef>{};
    component.adPopupDirective.viewContainerRef.clear = jest.fn();

    component.adPopupDirective.viewContainerRef.createComponent = jest
      .fn()
      .mockReturnValue({ instance: { close: new EventEmitter() } });

    component.resolvePopupVisibility(new SysquePopupConfig());
    expect(component.config).toBeTruthy();
  });

  it('should handle storage event for PlaceCouplingResponse', () => {
    component.facade.updateStorage(GlobalConstants.MSG_CONTENT, 'Please select at least one CableTray.');
    const event = new StorageEvent('storage', {
      key: GlobalConstants.MSG_TITLE,
      newValue: JSON.stringify('Some value'),
    });
    component.handleStorageEvent(event);
    expect(component.msgPopupContent).toEqual('Please select at least one CableTray.');
  });

  it('should call onDoneAction on onDoneClick call', () => {
    const onDoneActionSpy = jest.spyOn(appShellFacade, 'onDoneAction');

    component.onDoneClick();

    expect(onDoneActionSpy).toHaveBeenCalled();
  });
});
