

import { Item } from "../../../../../../../sysque/toolbelt/data-access/src/lib/domain/item";
import { ISystemPanelFrameFacade } from "../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface";
import { SystemPanelFrameComponent } from "./system-panel-frame.component";
import { of } from "rxjs";
import { GlobalConstants } from "../../constants/global-constants";
import { SystemState } from "../../models/system-state";

describe('SystemPanelFrameComponent', () => {
  let component: SystemPanelFrameComponent;
  let facade: ISystemPanelFrameFacade;
  facade = {} as ISystemPanelFrameFacade;
  facade.notifyGetFittingsListAction = jest.fn();
  facade.notifyGetCategoryListAction = jest.fn();
  facade.selectCategories = jest.fn().mockReturnValue(of([]));
  facade.selectFitting = jest.fn().mockReturnValue(of([]));
  facade.updateLocalStorage = jest.fn();
  facade.sendPopupRoutingAction = jest.fn();
  facade.selectCategories = jest.fn().mockReturnValue(of([]));

  beforeEach(() => {
    
    component = new SystemPanelFrameComponent(facade);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });  

  it('should initialize with default values', () => {
    component.ngOnInit();
    expect(component.system).toBe('');
    expect(component.isPanelSystem).toBe(true);
  });

  it('should handle value changes', () => {
    const event = { value: 'test' };
    component.onValueChanged(event);
    expect(component.isPanelSystem).toBe(false);
    expect(component.system).toBe('test');
    expect(component.menuItems[1].disabled).toBe(false);
    expect(component.menuItems[2].disabled).toBe(false);
  });

  it('should get tooltip item info', () => {
    const fittingItem: Item = {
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
      description: ""
    };
    const tooltipItems = component.getTooltipItemInfo(fittingItem);
    expect(tooltipItems.length).toBeGreaterThan(0);
  });

  it('should handle category changes', () => {
    const event = { value: 'test' };
    component.system = 'system';
    component.onCategoryChanged(event);
    expect(component.systemState.selectedCategory).toBe('test');
  });
  


  it('should handle context menu item for create', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
  it('should dispatch getFittingsListAction when category changes', () => {
    // Arrange
    const event = { value: 'testCategory' };
    const expectedAction = getFittingsListAction({ systemName: component.system, category: event.value });
  
    // Act
    component.onCategoryChanged(event);
  
    // Assert
    expect(store.dispatch).toHaveBeenCalledWith(expectedAction);
  });
  
  it('should update systemState and call updateStorage when category changes', () => {
    // Arrange
    const event = { value: 'testCategory' };
  
    // Act
    component.onCategoryChanged(event);
  
    // Assert
    expect(component.systemState.selectedCategory).toBe(event.value);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.SYSTEM_STATE, component.systemState);
  });  

  it('should dispatch create system action when Create System is selected', () => {
    let width: any = 493;
    let height: any = 295;
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    component.handleContextMenuItem('Create System');
    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: GlobalConstants.CREATE_SYSTEM_NAME_DIALOG, width: width, height: height }));
  });

  it('should dispatch rename system action when Rename System is selected', () => {
    let width: any = 493;
    let height: any = 301;
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    component.handleContextMenuItem('Rename System');
    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: GlobalConstants.RENAME_SYSTEM_NAME_DIALOG, width: width, height: height }));
  });

  it('should dispatch remove system action when Remove System is selected', () => {
    let width: any = 493;
    let height: any = 237;
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    component.handleContextMenuItem('Remove System');
    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG, width: width, height: height }));
  });

  describe('getTooltipItemInfo', () => {
    it('should return an array of TooltipItem objects', () => {
      // Arrange
      const fittingItem: Item = {
        description: 'Test Description',
        angle: '45',
        connectors: '2',
        displayPosition: 'Test Position',
        manufacturer: 'Test Manufacturer',
        sizeRange: 'Test Size Range',
        serviceColor: 'Test Service Color',
        shape: 'Test Shape',
        serviceType: 'Test Service Type',
        leadLength: '5',
        bendRadius: '2',
        id: '123',
        isDefault: false,
        image: '',
        isEnabled: false,
        tooltipItems: [],
        lengthTooltip: '10',
        name: 'Test Name',
        fittingType: 'Elbow',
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
        noOverride: false
      };
      const expectedTooltipItems: TooltipItem[] = [
        { header: 'FittingType', value: 'Elbow', valueAsArray: [] },
        { header: 'Angle', value: '45', valueAsArray: [] },
        { header: 'Connectors', value: '2', valueAsArray: [] },
        { header: 'Position', value: 'Test Position', valueAsArray: [] },
        { header: 'Manufacturer', value: 'Test Manufacturer', valueAsArray: [] },
        { header: 'Sizes', value: 'Test Size Range', valueAsArray: [] },
        { header: 'Shape', value: 'Test Shape', valueAsArray: [] },
        { header: 'Length', value: '10', valueAsArray: [] },
        { header: 'Service Type', value: 'Test Service Type', valueAsArray: [] },
        { header: 'Service Color', value: 'Test Service Color', valueAsArray: [] },
        { header: 'Lead Length', value: '5', valueAsArray: [] },
        { header: 'Bend Radius', value: '2', valueAsArray: [] }
      ];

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
      expect(facadeSpy).toHaveBeenCalledWith(GlobalConstants.SYSTEM_STATE, new SystemState());
    });
});