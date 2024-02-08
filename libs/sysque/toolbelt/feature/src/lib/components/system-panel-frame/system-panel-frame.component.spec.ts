import { Item } from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/item';
import {
  ISystemPanelFrameFacade,
  SYSTEM_PANEL_FRAME_FACADE_TOKEN,
} from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface';
import { SystemPanelFrameComponent } from './system-panel-frame.component';
import { Observable, Subject, of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PanelDetails } from '../../models/panel-detail';

describe('SystemPanelFrameComponent', () => {
  let component: SystemPanelFrameComponent;
  let fixture: ComponentFixture<SystemPanelFrameComponent>;
  let facade: ISystemPanelFrameFacade;
  facade = {} as ISystemPanelFrameFacade;
  facade.notifyGetFittingsListAction = jest.fn();
  facade.notifyGetCategoryListAction = jest.fn();
  facade.selectCategories = jest.fn().mockReturnValue(of([]));
  facade.selectFitting = jest.fn().mockReturnValue(of([]));
  facade.updateLocalStorage = jest.fn();
  facade.sendPopupRoutingAction = jest.fn();
  facade.selectSystems = jest.fn().mockReturnValue(of([]));
  facade.getLocalStorage =jest.fn().mockReturnValue(of({}));
  facade.selectHangerNeeded = jest.fn().mockReturnValue(of(false));
  facade.updateHangerNeeded = jest.fn();
  facade.updateClearance = jest.fn();
  facade.selectClearance = jest.fn().mockReturnValue(of(false));
  facade.getWireFillList = jest.fn().mockReturnValue(of([]));
  facade.selectWireFillList = jest.fn().mockReturnValue(of([]));
  facade.getcircuitList = jest.fn().mockReturnValue(of([]));
  facade.selectCircuitList = jest.fn().mockReturnValue(of([]));
  facade.getDockableVars = jest.fn().mockReturnValue(of({}));
  facade.selectDockableVars = jest.fn().mockReturnValue(of({}));
  facade.checkPanelType = jest.fn().mockReturnValue(of(''));
  facade.selectPanelType = jest.fn().mockReturnValue(of(''));
  facade.getPorjectList = jest.fn().mockReturnValue(of([]));
  facade.selectProjectList = jest.fn().mockReturnValue(of([]));
  facade.notifyGetDockablePanelListAction = jest.fn();
  facade.selectDockablePanelList = jest.fn().mockReturnValue(of([]));
  facade.updateSystemList = jest.fn();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SystemPanelFrameComponent],
      imports: [RouterTestingModule],
      providers: [{ provide: SYSTEM_PANEL_FRAME_FACADE_TOKEN, useValue: facade }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(SystemPanelFrameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should update the hanger needed value and local storage', () => {
    const event = { detail: true };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateHangerNeededSpy = jest.spyOn(facade, 'updateHangerNeeded');
    const selectHangerNeededSpy = jest.spyOn(facade, 'selectHangerNeeded');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
  
    component.onHangertValueChanged(event);
  
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
    expect(updateHangerNeededSpy).toHaveBeenCalledWith(component.system, event.detail);
    expect(selectHangerNeededSpy).toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
  });

  it('should update the isCableTrayClearanceNeeded value and local storage', () => {
    const event = true;
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateClearanceSpy = jest.spyOn(facade, 'updateClearance');
    const selectClearanceSpy = jest.spyOn(facade, 'selectClearance');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
  
    component.updateIsClearance(event);
  
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
    expect(updateClearanceSpy).toHaveBeenCalledWith(component.system, event);
    expect(selectClearanceSpy).toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
  });

  it('should initialize system type for panel system', () => {
    const selectedSystem = 'panel';
    const panelType = { value: true };
    const panelList :PanelDetails[]= [{PanelName: 'panel1',ProjectName:'project1'}, {PanelName: 'panel2',ProjectName:'project2'}]; // Assuming PanelDetails has a property panelName
    
    jest.spyOn(facade, 'selectPanelType').mockReturnValue(of(panelType));
    jest.spyOn(facade, 'notifyGetDockablePanelListAction');
    jest.spyOn(facade, 'selectDockablePanelList').mockReturnValue(of(panelList));
    jest.spyOn(facade, 'updateLocalStorage');
    
    component.initializeSystemType(selectedSystem);
    
    expect(facade.selectPanelType).toHaveBeenCalled();
    expect(facade.notifyGetDockablePanelListAction).toHaveBeenCalled();
    expect(facade.selectDockablePanelList).toHaveBeenCalled();
    expect(component.isPanelSystem).toBe(panelType.value);
    expect(component.panelsList).toEqual(panelList);
    expect(facade.updateLocalStorage).toHaveBeenCalledWith('panelList', component.panelsList);
  });
  
  // it('should initialize system type for non-panel system', () => {
  //   const selectedSystem = 'non-panel';
  //   const projectList = ['project1', 'project2'];
  //   component.system='non-panel';
  //   jest.spyOn(facade, 'getPorjectList');
  //   jest.spyOn(facade, 'selectProjectList').mockReturnValue(of(projectList));
  //   jest.spyOn(facade, 'updateLocalStorage');
  
  //   component.initializeSystemType(component.system);
  
  //   expect(facade.getPorjectList).toHaveBeenCalledWith(component.system);
  //   expect(facade.selectProjectList).toHaveBeenCalled();
  //   expect(component.projectList).toEqual(projectList);
  //   expect(facade.updateLocalStorage).toHaveBeenCalledWith('projectList', component.projectList);
  // });

  it('should update the docked state and wire spec list on project value change', () => {
    const event = 'test project';
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    const getWireFillListSpy = jest.spyOn(facade, 'getWireFillList');
    const selectWireFillListSpy = jest.spyOn(facade, 'selectWireFillList').mockReturnValue(of(['test']));
    
    const wirefill=['test'];
  
    component.onProjectValueChanged(event);
  
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
    expect(getWireFillListSpy).toHaveBeenCalledWith(event);
    expect(selectWireFillListSpy).toHaveBeenCalled();
    expect(component.wireSpecList).toEqual(wirefill);
  });

  it('should update the wirefillSpec value and local storage', () => {
    const event = 'test wirefill';
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
  
    component.onWireFillValueChanged(event);
  
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
    expect(component.dockedState.wirefillSpec).toBe(event);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
  });

  it('should update the docked state and local storage on text input change', () => {
    const event = { label: 'test', value: '123' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
  
    component.onTextInputChanged(event);
  
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
    expect(component.numberInput).toContain(event);
    expect(component.dockedState.cableTrayNumberText).toEqual(component.numberInput);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
  });
  
  it('should update the docked state and local storage on text input change when label already exists', () => {
    const event = { label: 'test', value: '456' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
  
    component.numberInput = [{ label: 'test', value: 123 }];
    component.dockedState.cableTrayNumberText = component.numberInput;
  
    component.onTextInputChanged(event);
  
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
    expect(component.numberInput).toContain(event);
    expect(component.numberInput).not.toContain({ label: 'test', value: '123' });
    expect(component.dockedState.cableTrayNumberText).toEqual(component.numberInput);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
  });

it('should update the docked state and local storage on circuit checkbox change', () => {
  const event = { checked: false, label: 'test' };
  const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
  const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

  component.checkedCircuit = [{ label: 'test', checked: true }];
  component.dockedState.checkBoxConfigs = component.checkedCircuit;

  component.getUpdatedCircuit(event);

  expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
  expect(component.checkedCircuit).not.toContain({ label: 'test', checked: true });
  expect(component.dockedState.checkBoxConfigs).toEqual(component.checkedCircuit);
  expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
});

it('should update the docked state and local storage on circuit checkbox change when checked', () => {
  const event = { checked: true, label: 'test' };
  const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
  const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

  component.getUpdatedCircuit(event);

  expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
  expect(component.checkedCircuit).toContain(event);
  expect(component.dockedState.checkBoxConfigs).toEqual(component.checkedCircuit);
  expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
});

it('should update the docked state and local storage on panel value change', () => {
  const event = ['test panel', 'test project'];
  const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
  const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
  const getcircuitListSpy = jest.spyOn(facade, 'getcircuitList');
  const selectCircuitListSpy = jest.spyOn(facade, 'selectCircuitList').mockReturnValue(of(['circuit1', 'circuit2']));

  component.onPanelValueChanged(event);

  expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE);
  expect(getcircuitListSpy).toHaveBeenCalledWith('test project', 'test panel');
  expect(selectCircuitListSpy).toHaveBeenCalled();
  expect(component.circuitList).toEqual(['circuit1', 'circuit2']);
  expect(component.checkBoxConfigs).toEqual([
    { label: 'circuit1', checked: false },
    { label: 'circuit2', checked: false },
  ]);
  expect(component.dockedState.projectAndPanelName).toEqual(event);
  expect(component.dockedState.checkBoxConfigs).toEqual([]);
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

  // it('should reset state on beforeunloadHandler call', () => {
  //   const consoleSpy = jest.spyOn(console, 'log');
  //   const facadeSpy = jest.spyOn(facade, 'updateLocalStorage');
  //   const event = new Event('beforeunload');

  //   component.beforeunloadHandler(event);

  //   expect(consoleSpy).toHaveBeenCalledWith('By refreshing this page you may lost all data.');
  //   expect(component.showAddFittingBtn).toBe(false);
  //   expect(facadeSpy).toHaveBeenCalled();
  // });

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

      component = new SystemPanelFrameComponent(facade);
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

 

  it('should hide the add fitting button on beforeunload event', () => {
    // Arrange
    const event = { type: 'beforeunload' };
    component.showAddFittingBtn = true;
  
    // Act
    component.beforeunloadHandler(event);
  
    // Assert
    expect(component.showAddFittingBtn).toBe(false);
  });

  it('should update local storage when add fitting is clicked', () => {
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    component.addFittingClickedNotification();
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ADD_FITTING_SYSTEM_STATE, component.dockedState);
  });
     it('should handle storage event and update docked state', () => {
      const event = new StorageEvent('storage', {
        key: GlobalConstants.DOCKED_SYSTEM_STATE,
        newValue: JSON.stringify({ system: 'test' }),
      });
  
      component.storageEventListener(event);
  
      expect(component.dockedState).toEqual({ system: 'test' });
    });

    it('should update the dockedState when the event key is GlobalConstants.DOCKED_SYSTEM_STATE', () => {
      const event = new StorageEvent('storage', {
        key: GlobalConstants.DOCKED_SYSTEM_STATE,
        newValue: JSON.stringify({ /* dockedState object */ }),
      });

      component.storageEventListener(event);

      expect(component.dockedState).toEqual({ /* dockedState object */ });
    });

    it('should call updateSystemList and selectSystems when the event key is in systemActions', () => {
      const event = new StorageEvent('storage', {
        key: GlobalConstants.SYSTEM_CREATION_SUCCESS,
      });

      const updateSystemListSpy = jest.spyOn(facade, 'updateSystemList');
      const selectSystemsSpy = jest.spyOn(facade, 'selectSystems').mockReturnValue(of([]));

      component.storageEventListener(event);

      expect(updateSystemListSpy).toHaveBeenCalled();
      expect(selectSystemsSpy).toHaveBeenCalled();
    });

    // it('should reset categoryList$, fittingsList$, stateCategoryList$, and fittingsList when the event key is in systemActions and not GlobalConstants.SYSTEM_CREATION_SUCCESS', () => {
    //   const event = new StorageEvent('storage', {
    //     key: GlobalConstants.SYSTEM_DELETED_SUCCESS,
    //   });

    //   component.storageEventListener(event);

    //   expect(component.categoryList$).toEqual(of([]));
    //   expect(component.fittingsList$).toEqual(of([]));
    //   expect(component.stateCategoryList$).toEqual(of([]));
    //   expect(component.fittingsList).toEqual([]);
    // });

    it('should set default category and fitting list', () => {
      const mockCategories = [{ tabName: 'test', tabType: 'test', isCustomContent: 'test' }];
      const fittingsList$: Observable<Item[]> = new Subject<Item[]>();
      component.categoryList$ = of(mockCategories);
      component.fittingsList$ = fittingsList$;
      component.system = 'system';
      component.defaultCategory = 'category';
      component.fittingsList = [];
      jest.spyOn(facade, 'notifyGetFittingsListAction');
      jest.spyOn(facade, 'getLocalStorage').mockReturnValue(component.dockedState);
    
      component.setDefaultCategoryAndFittingList();
    
      expect(component.defaultCategory).toBe('test');
      expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith(component.system, component.defaultCategory);
      expect(component.dockedState.selectedCategory).toBe('test');
      expect(component.showClearance).toBe(true);
      expect(facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.DOCKED_SYSTEM_STATE, component.dockedState);
    });
  
});
