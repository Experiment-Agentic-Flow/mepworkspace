import { Item } from "../../../../../../../sysque/toolbelt/data-access/src/lib/domain/item";
import { ISystemPanelFrameFacade } from "../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface";
import { SystemPanelFrameComponent } from "./system-panel-frame.component";
import { Observable, of } from "rxjs";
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

  it('should handle category changes and update local storage', () => {
    const event = { value: 'test' };
    const notifyGetFittingsListActionSpy = jest.spyOn(facade, 'notifyGetFittingsListAction');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.system = 'system';
    component.onCategoryChanged(event);

    expect(component.systemState.selectedCategory).toBe('test');
    expect(component.fittingsList).toEqual([]);
    expect(notifyGetFittingsListActionSpy).toHaveBeenCalledWith(component.system, event.value);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSTEM_STATE, component.systemState);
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
    expect(facadeSpy).toHaveBeenCalledWith(GlobalConstants.SYSTEM_STATE, new SystemState());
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
          description: ''
        }
      ];

      facade = {
        notifyGetFittingsListAction: jest.fn(),
        notifyGetCategoryListAction: jest.fn(),
        selectCategories: jest.fn().mockReturnValue(of([])),
        selectFitting: jest.fn().mockReturnValue(of(mockFittingsList)),
        updateLocalStorage: jest.fn(),
        sendPopupRoutingAction: jest.fn()
      } as ISystemPanelFrameFacade;

      component = new SystemPanelFrameComponent(facade);
      fittingsList$ = component.fittingsList$;
    });

    it('should initialize with default values', () => {
      component.ngOnInit();
      expect(component.system).toBe('');
      expect(component.isPanelSystem).toBe(true);
    });
  });
});