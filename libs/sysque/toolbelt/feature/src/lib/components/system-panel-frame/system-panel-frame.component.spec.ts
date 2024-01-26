import { Item } from "../../../../../../../sysque/toolbelt/data-access/src/lib/domain/item";
import { ISystemPanelFrameFacade, SYSTEM_PANEL_FRAME_FACADE_TOKEN } from "../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface";
import { SystemPanelFrameComponent } from "./system-panel-frame.component";
import { Observable, of } from "rxjs";
import { GlobalConstants } from "../../constants/global-constants";
import { SystemState } from "../../models/system-state";
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { RouterTestingModule } from '@angular/router/testing';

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

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [SystemPanelFrameComponent],
      imports: [RouterTestingModule],
      providers: [
        { provide: SYSTEM_PANEL_FRAME_FACADE_TOKEN, useValue: facade }],

    }).compileComponents();
    fixture = TestBed.createComponent(SystemPanelFrameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
      description: "",
      itemType: "",
      isEditViewSettings: false,
      isHanger: "",
      isSysQueConnectOn: false,
      offSetType: "",
      bendType: "" 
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
          description: '',
          itemType: "",
          isEditViewSettings: false,
          isHanger: "",
          isSysQueConnectOn: false,
          offSetType: "",
          bendType: "" 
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

          //#region manage mode styling tests
          it('should have the manage-mode class when in manage mode', () => {
            fixture.componentInstance.manageMode = true;
            fixture.detectChanges();
            const element = fixture.debugElement.query(By.css('.s-panel-frame'));
            expect(element).toBeTruthy();
            const className = element.nativeElement.className;
            expect(className).toContain('manage-mode');
            //assert default values because Jest doesn't seem to be able to get the computed styles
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
            //assert default values because Jest doesn't seem to be able to get the computed styles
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
            //assert default values because Jest doesn't seem to be able to get the computed styles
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
            //assert default values because Jest doesn't seem to be able to get the computed styles
            const position = window.getComputedStyle(element.nativeElement).position;
            expect(position).toEqual('');
            const bottom = window.getComputedStyle(element.nativeElement).bottom;
            expect(bottom).toEqual('');
            const display = window.getComputedStyle(element.nativeElement).display;
            expect(display).toEqual('block');
            const flexDirection = window.getComputedStyle(element.nativeElement).flexDirection;
            expect(flexDirection).toEqual('');
          });
          //#endregion manage mode styling tests
  });
});