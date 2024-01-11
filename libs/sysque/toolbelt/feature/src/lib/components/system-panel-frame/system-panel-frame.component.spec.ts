import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SystemPanelFrameComponent } from './system-panel-frame.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { getCategoryListAction, getFittingsListAction, sendPopupRoutingAction } from '../../+state/toolbelt.actions';
import { GlobalConstants } from '../../constants/global-constants';
import { selectCategories, selectFittings } from '../../+state/tool-belt.selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { NgZone } from '@angular/core';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { of } from 'rxjs';
import { SystemState } from '../../models/system-state';
import { By } from '@angular/platform-browser';

describe('SystemPanelFrameComponent', () => {
  let component: SystemPanelFrameComponent;
  let fixture: ComponentFixture<SystemPanelFrameComponent>;
  let store: MockStore;
  const localStorageService = <LocalStorageService>{};
  localStorageService.getStorage = jest.fn().mockReturnValue({ selectedSystem: 'test' });
  localStorageService.updateStorage = jest.fn();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [SystemPanelFrameComponent],
      providers: [
        provideMockStore(),
        { provide: LocalStorageService, useValue: localStorageService }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemPanelFrameComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(MockStore);
    fixture.detectChanges();
    jest.spyOn(store, 'dispatch');
    jest.spyOn(store, 'select');
  });

  it('should create', () => {
    const ngZone = TestBed.inject(NgZone);

    expect(component).toBeTruthy();
  });

  it('should handle value changes', () => {
    component.isPanelSystem = true;
    component.showAddFittingBtn = false;
    component.menuItems = [
      { disabled: false },
      { disabled: true },
      { disabled: true },
    ];
    component.onValueChanged({ value: 'test' });
    expect(component.isPanelSystem).toBe(false);
    expect(component.showAddFittingBtn).toBe(true);
    expect(component.system).toBe('test');
    expect(component.menuItems[1].disabled).toBe(false);
    expect(component.menuItems[2].disabled).toBe(false);
    expect(store.dispatch).toHaveBeenCalledWith(getCategoryListAction({ systemName: "test" }));
    expect(store.select).toHaveBeenCalledWith(selectCategories);
  });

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
        { header: 'FittingType', value: 'Elbow' },
        { header: 'Angle', value: '45' },
        { header: 'Connectors', value: '2' },
        { header: 'Position', value: 'Test Position' },
        { header: 'Manufacturer', value: 'Test Manufacturer' },
        { header: 'Sizes', value: 'Test Size Range' },
        { header: 'Shape', value: 'Test Shape' },
        { header: 'Length', value: '10' },
        { header: 'Service Type', value: 'Test Service Type' },
        { header: 'Service Color', value: 'Test Service Color' },
        { header: 'Lead Length', value: '5' },
        { header: 'Bend Radius', value: '2' }
      ];

      // Act
      const result = component.getTooltipItemInfo(fittingItem);

      // Assert
      expect(result).toEqual(expectedTooltipItems);
    });
  });

  describe('menuItems', () => {
    it('should have the correct labels', () => {
      expect(component.menuItems[0].label).toBe('Create System');
      expect(component.menuItems[1].label).toBe('Rename System');
      expect(component.menuItems[2].label).toBe('Remove System');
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

    describe('beforeunloadHandler', () => {
      it('should update showAddFittingBtn to false and call updateStorage', () => {
        // Arrange
        const event = { /* mock event object */ };
        const updateStorageSpy = jest.spyOn((component as any).localStorageService, 'updateStorage');

        // Act
        component.beforeunloadHandler(event);

        // Assert
        expect(component.showAddFittingBtn).toBe(false);
        expect(updateStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSTEM_STATE, new SystemState());
      });

      it('should log a warning message', () => {
        // Arrange
        const event = { /* mock event object */ };
        const consoleSpy = jest.spyOn(console, 'log');

        // Act
        component.beforeunloadHandler(event);

        // Assert
        expect(consoleSpy).toHaveBeenCalledWith('By refreshing this page you may lost all data.');
      });

      //#region manage mode styling tests
      it('should have the manage-mode class when in manage mode', () => {
        component.manageMode = true;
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
        component.manageMode = false;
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
        component.manageMode = true;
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
        component.manageMode = false;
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
});