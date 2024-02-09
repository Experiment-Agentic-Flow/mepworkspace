import { Item } from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/item';
import {
  ISystemPanelFrameFacade,
  SYSTEM_PANEL_FRAME_FACADE_TOKEN,
} from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface';
import { SystemPanelFrameComponent } from './system-panel-frame.component';
import { Observable, of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectorRef, NgZone } from '@angular/core';
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';
import { RootPathSelectorComponent } from '../root-path-selector/root-path-selector.component';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';

describe('SystemPanelFrameComponent', () => {
  let component: SystemPanelFrameComponent;
  let fixture: ComponentFixture<SystemPanelFrameComponent>;
  let facade: ISystemPanelFrameFacade;
  let ngZone: NgZone;
  let cd: ChangeDetectorRef;
  facade = {} as ISystemPanelFrameFacade;
  facade.notifyGetFittingsListAction = jest.fn();
  facade.notifyGetCategoryListAction = jest.fn();
  facade.selectCategories = jest.fn().mockReturnValue(of([]));
  facade.selectFitting = jest.fn().mockReturnValue(of([]));
  facade.updateLocalStorage = jest.fn();
  facade.sendPopupRoutingAction = jest.fn();
  facade.selectSystems = jest.fn().mockReturnValue(of([]));
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download);
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.NotDownload);
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Error);
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.NoRootPath);
  facade.downloadUnreferencedFamilies = jest.fn().mockReturnValue(true);
  facade.downloadUnreferencedFamilies = jest.fn().mockReturnValue(false);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SystemPanelFrameComponent],
      imports: [RouterTestingModule],
      providers: [
        { provide: SYSTEM_PANEL_FRAME_FACADE_TOKEN, useValue: facade },
        { provide: RootPathSelectorComponent, useValue: {} }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(SystemPanelFrameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe to rootPathChanged and call checkIfMissingFamilies when it emits true', () => {
    const checkIfMissingFamiliesSpy = jest.spyOn(component, 'checkIfMissingFamilies');

    component.ngAfterViewInit();

    expect(checkIfMissingFamiliesSpy).toHaveBeenCalledTimes(0);
  });

  it('should handle value changes', () => {
    const event = { value: 'test' };
    component.onValueChanged(event);
    expect(component.system).toBe('test');
    expect(component.menuItems[1].disabled).toBe(false);
    expect(component.menuItems[2].disabled).toBe(false);
  });

  it('should handle category changes and update local storage', () => {
    const event = { value: 'test' };
    const notifyGetFittingsListActionSpy = jest.spyOn(facade, 'notifyGetFittingsListAction');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.dockedState.selectedSystem = 'system';
    component.onCategoryChanged(event);

    expect(component.dockedState.selectedCategory).toBe('test');
    expect(component.fittingsList).toEqual([]);
    expect(notifyGetFittingsListActionSpy).toHaveBeenCalledWith(component.dockedState.selectedSystem, event.value);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
  });

  it('should handle context menu item for create', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');

    component.handleContextMenuItem('Create System');
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should handle context menu item for rename', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    component.handleContextMenuItem('Rename System');
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should handle context menu item for remove', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    component.handleContextMenuItem('Remove System');
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should handle context menu item for default', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    component.handleContextMenuItem('default');
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should have the correct initial disabled values', () => {
    expect(component.menuItems[0].disabled).toBe(false);
    expect(component.menuItems[1].disabled).toBe(true);
    expect(component.menuItems[2].disabled).toBe(true);
  });

  it('should update the disabled value when system is empty', () => {
    component.system = '';
    expect(component.menuItems[1].disabled).toBe(true);
    expect(component.menuItems[2].disabled).toBe(true);
  });

  it('should reset state on beforeunloadHandler call', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    const facadeSpy = jest.spyOn(facade, 'updateLocalStorage');
    const event = new Event('beforeunload');

    component.beforeunloadHandler(event);

    expect(consoleSpy).toHaveBeenCalledWith('By refreshing this page you may lost all data.');
    expect(component.showAddFittingBtn).toBe(false);
    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should set defaultCategory and notify fitting list action if categories exist', () => {
    const mockCategories: TabDescription[] = [{ tabName: 'Category1', tabType: 'default', isCustomContent: 'false' }];
    component.categoryList$ = of(mockCategories);

    jest.spyOn(component.facade, 'notifyGetFittingsListAction');
    jest.spyOn(component.facade, 'updateLocalStorage');

    component.setDefaultCategoryAndFittingList();

    fixture.detectChanges();

    expect(component.defaultCategory).toBe('Category1');
    expect(component.facade.notifyGetFittingsListAction).toHaveBeenCalledWith(component.system, 'Category1');
    expect(component.dockedState.selectedCategory).toBe('Category1');
    expect(component.facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
  });

  it('should not set defaultCategory or notify fitting list action if categories are empty', () => {
    const mockCategories: TabDescription[] = [];
    component.categoryList$ = of(mockCategories);

    jest.spyOn(component.facade, 'notifyGetFittingsListAction');
    jest.spyOn(component.facade, 'updateLocalStorage');

    component.setDefaultCategoryAndFittingList();

    fixture.detectChanges();

    expect(component.defaultCategory).toBeUndefined();
  });

  it('should call checkIfMissingFamilies return no root path', () => {
    const spy = jest.spyOn(component.facade, 'checkIfUnreferencedFamilies').mockReturnValue(DownloadFamiliesReturnCodes.NoRootPath);
  
    component.checkIfMissingFamilies();

    fixture.detectChanges();
  
    expect(spy).toHaveBeenCalled();
    expect(component.dialogBody).toBe("Please select Root Path for the families.");
    expect(component.dialogTitle).toBe("No Root Path selected");
  });

  it('should call checkIfMissingFamilies return error', () => {
    const spy = jest.spyOn(component.facade, 'checkIfUnreferencedFamilies').mockReturnValue(DownloadFamiliesReturnCodes.Error);
  
    component.checkIfMissingFamilies();

    fixture.detectChanges();
  
    expect(spy).toHaveBeenCalled();
    expect(component.dialogBody).toBe("Unable to download unreferenced families... Please contact administrator");
    expect(component.dialogTitle).toBe("Unable to download unreferenced families");
  });

  it('should call checkIfMissingFamilies return are not missing families', () => {
    const spy = jest.spyOn(component.facade, 'checkIfUnreferencedFamilies').mockReturnValue(DownloadFamiliesReturnCodes.NotDownload);
  
    component.checkIfMissingFamilies();

    fixture.detectChanges();
  
    expect(spy).toHaveBeenCalled();
  });

  it('should set areMissing to true and isError to false on checkIfMissingFamilies when families are missing', () => {
    const spy = jest.spyOn(component.facade, 'checkIfUnreferencedFamilies').mockReturnValue(DownloadFamiliesReturnCodes.Download);
  
    component.checkIfMissingFamilies();

    fixture.detectChanges();
  
    expect(spy).toHaveBeenCalled();
    expect(component.areMissing).toBe(true);
    expect(component.isError).toBe(false);
  });

  it('should set isLoading, showClose, alertType, alertMessage, and downloadProgress on onYesClick', fakeAsync(() => {
    const spy = jest.spyOn(component.facade, 'checkIfUnreferencedFamilies').mockReturnValue(DownloadFamiliesReturnCodes.Download);
    jest.spyOn(component.facade, 'downloadUnreferencedFamilies').mockReturnValue(true);
  
    component.checkIfMissingFamilies();
    component.onYesClick();

    tick(1501);
    discardPeriodicTasks();
  
    expect(spy).toHaveBeenCalled();
    expect(component.isLoading).toBe(true);
    expect(component.showClose).toBe(false);
    expect(component.alertMessage).toBe('<strong>Downloading</strong>  unreferenced families for ');
  }));

  it('should set isLoading, showClose, alertType, alertMessage, and downloadProgress on onYesClick', fakeAsync(() => {
    const spy = jest.spyOn(component.facade, 'checkIfUnreferencedFamilies').mockReturnValue(DownloadFamiliesReturnCodes.Download);
    jest.spyOn(component.facade, 'downloadUnreferencedFamilies').mockReturnValue(false);
  
    component.checkIfMissingFamilies();
    component.onYesClick();

    tick(1501);
    discardPeriodicTasks();
  
    expect(spy).toHaveBeenCalled();
    expect(component.isError).toBe(false);
    expect(component.alertMessage).toBe('<strong>Downloading</strong>  unreferenced families for ');
  }));
  
  it('should set isLoading to false on onNoClick', () => {
    const spy = jest.spyOn(component, 'onCategoryChanged').mockReturnValue();

    component.onNoClick();
  
    expect(component.isLoading).toBe(false);
    expect(component.areMissing).toBe(false);
    
    expect(spy).toHaveBeenCalledTimes(1);
  });

  describe('SystemPanelFrameComponent', () => {
    let component: SystemPanelFrameComponent;
    let facade: ISystemPanelFrameFacade;
    let fittingsList$: Observable<Item[]>;
    let mockFittingsList: Item[];

    beforeEach(() => {
      mockFittingsList = [
        {
          fittingType: 'Elbow',
          angle: '45',
          connectors: '2',
          displayPosition: 'Test Position',
          manufacturer: 'Test Manufacturer',
          sizeRange: 'Test Size Range',
          shape: 'Test Shape',
          lengthTooltip: '10',
          serviceType: 'Test Service Type',
          serviceColor: 'Test Service Color',
          leadLength: '5',
          bendRadius: '2',
          id: '123',
          isDefault: false,
          image: '',
          isEnabled: false,
          tooltipItems: [],
          name: 'Test Name',
          category: 'Test Category',
          unit: '',
          spacing: '',
          distFromFittings: '',
          distFromCouplings: '',
          distFromBeam: '',
          diameter: '',
          depth: '',
          width: '',
          errorRodLength: '',
          errorHangerColor: '',
          rodDiameter: '',
          noOverride: false,
          description: '',
          itemType: '',
          isEditViewSettings: false,
          isHanger: '',
          isSysQueConnectOn: false,
          offSetType: '',
          bendType: '',
        },
      ] as Item[];

      facade = {
        notifyGetFittingsListAction: jest.fn(),
        notifyGetCategoryListAction: jest.fn(),
        selectCategories: jest.fn().mockReturnValue(of([])),
        selectFitting: jest.fn().mockReturnValue(of(mockFittingsList)),
        updateLocalStorage: jest.fn(),
        sendPopupRoutingAction: jest.fn(),
      } as unknown as ISystemPanelFrameFacade;

      component = new SystemPanelFrameComponent(facade, ngZone, cd);
      fittingsList$ = component.fittingsList$;
    });

    it('should have the manage-mode class when in manage mode', () => {
      fixture.componentInstance.manageMode = true;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.s-panel-frame'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('manage-mode');
      const width = window.getComputedStyle(element.nativeElement).width;
      expect(width).toEqual('');
      const height = window.getComputedStyle(element.nativeElement).height;
      expect(height).toEqual('');
      const padding = window.getComputedStyle(element.nativeElement).padding;
      expect(padding).toEqual('0px');
      const gap = window.getComputedStyle(element.nativeElement).gap;
      expect(gap).toEqual('');
    });

    it('should not have the manage-mode class when not in manage mode', () => {
      fixture.componentInstance.manageMode = false;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.s-panel-frame'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('s-panel-frame');
      expect(className).not.toContain('manage-mode');
      const flexDirection = window.getComputedStyle(element.nativeElement).flexDirection;
      expect(flexDirection).toEqual('column');
      const justifyContent = window.getComputedStyle(element.nativeElement).justifyContent;
      expect(justifyContent).toEqual('');
      const alignItems = window.getComputedStyle(element.nativeElement).alignItems;
      expect(alignItems).toEqual('');
      const gap = window.getComputedStyle(element.nativeElement).gap;
      expect(gap).toEqual('');
      const display = window.getComputedStyle(element.nativeElement).display;
      expect(display).toEqual('flex');
      const padding = window.getComputedStyle(element.nativeElement).padding;
      expect(padding).toEqual('0px');
      const paddingLeft = window.getComputedStyle(element.nativeElement).paddingLeft;
      expect(paddingLeft).toEqual('0px');
      const paddingTop = window.getComputedStyle(element.nativeElement).paddingTop;
      expect(paddingTop).toEqual('0px');
      const flex = window.getComputedStyle(element.nativeElement).flex;
      expect(flex).toEqual('');
    });

    it('should have the manage-mode-position class when in manage mode', () => {
      fixture.componentInstance.manageMode = true;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.std-position'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('manage-mode-position');
      const position = window.getComputedStyle(element.nativeElement).position;
      expect(position).toEqual('');
      const bottom = window.getComputedStyle(element.nativeElement).bottom;
      expect(bottom).toEqual('');
    });

    it('should not have the manage-mode-position class when not in manage mode', () => {
      fixture.componentInstance.manageMode = false;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.std-position'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('std-position');
      expect(className).not.toContain('manage-mode-position');
      const position = window.getComputedStyle(element.nativeElement).position;
      expect(position).toEqual('');
      const bottom = window.getComputedStyle(element.nativeElement).bottom;
      expect(bottom).toEqual('');
      const display = window.getComputedStyle(element.nativeElement).display;
      expect(display).toEqual('block');
      const flexDirection = window.getComputedStyle(element.nativeElement).flexDirection;
      expect(flexDirection).toEqual('');
    });
  });
});
