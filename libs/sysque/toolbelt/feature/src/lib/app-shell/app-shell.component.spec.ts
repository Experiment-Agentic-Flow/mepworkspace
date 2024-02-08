import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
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
import { DownloadFamiliesReturnCodes } from '../models/download-families-return-codes';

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
  appShellFacade.checkIfMissingFamilies = jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download);
  appShellFacade.downloadMissingFamilies = jest.fn().mockReturnValue(true);
  appShellFacade.downloadCustomContentFamilies = jest.fn();
  appShellFacade.checkIfMissingCustomFamilies = jest.fn().mockReturnValue(true);
  appShellFacade.checkIfMissingCustomFamilies = jest.fn().mockReturnValue(false);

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

  it('should call ngAfterViewInit', () => {
    const spy1 = jest.spyOn(component, 'ngAfterViewInit');
    const spy2 = jest.spyOn(component, 'checkIfMissingFamilies');
    const spy3 = jest.spyOn(component, 'downloadCustomContentFamilies');

    component.ngAfterViewInit();
    
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
    expect(spy3).toHaveBeenCalled();
  });

  it('should dispatch Initialize Data', () => {
    const spy = jest.spyOn(component.facade, 'initializeData');
    component.ngOnInit();
    fixture.detectChanges();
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
  
  it('should set areMissing to true and isError to false on checkIfMissingFamilies when families are missing', () => {
    const spy = jest.spyOn(component.facade, 'checkIfMissingFamilies').mockReturnValue(DownloadFamiliesReturnCodes.Download);
  
    component.checkIfMissingFamilies();

    fixture.detectChanges();
  
    expect(spy).toHaveBeenCalled();
    expect(component.areMissing).toBe(true);
    expect(component.isError).toBe(false);
  });

  it('should call checkIfMissingFamilies return error', () => {
    const spy = jest.spyOn(component.facade, 'checkIfMissingFamilies').mockReturnValue(DownloadFamiliesReturnCodes.Error);
  
    component.checkIfMissingFamilies();

    fixture.detectChanges();
  
    expect(spy).toHaveBeenCalled();
    expect(component.dialogBody).toBe("Unable to download missing families... Please contact administrator");
    expect(component.dialogTitle).toBe("Unable to download missing families");
  });

  it('should call downloadCustomContentFamilies', fakeAsync(() => {
    const spy = jest.spyOn(component, 'downloadCustomContentFamilies');
    jest.spyOn(component.facade, 'downloadCustomContentFamilies');
     jest.spyOn(component.facade, 'checkIfMissingCustomFamilies').mockReturnValue(true);
  
    component.downloadCustomContentFamilies();

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();
  
    expect(spy).toHaveBeenCalled();
  }));

  it('should call checkIfMissingCustomFamilies', fakeAsync(() => {
    const spy = jest.spyOn(component.facade, 'checkIfMissingCustomFamilies').mockReturnValue(false);
    jest.spyOn(component, 'downloadCustomContentFamilies');
  
    component.downloadCustomContentFamilies();
  
    expect(spy).toHaveBeenCalled();
  }));
  
  it('should set isLoading, showClose, alertType, alertMessage, and downloadProgress on onYesClick', fakeAsync(() => {
    const spy = jest.spyOn(component.facade, 'checkIfMissingFamilies').mockReturnValue(DownloadFamiliesReturnCodes.Download);
  
    component.checkIfMissingFamilies();
    component.onYesClick();

    tick(1501);
    discardPeriodicTasks();
    fixture.detectChanges();
  
    expect(spy).toHaveBeenCalled();
    expect(component.isLoading).toBe(true);
    expect(component.showClose).toBe(false);
    expect(component.alertMessage).toBe('<strong>Downloading</strong>  missing families');
  }));
  
  it('should set isLoading to false on onNoClick', () => {
    component.onNoClick();

    fixture.detectChanges();
  
    expect(component.isLoading).toBe(false);
    expect(component.areMissing).toBe(false);
  });
  
});
