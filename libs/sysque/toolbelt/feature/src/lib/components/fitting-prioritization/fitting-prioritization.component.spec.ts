/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FittingPrioritizationComponent } from './fitting-prioritization.component';
import {
  FITTING_PRIORITIZATION_FACADE_TOKEN,
  IFittingPrioritizationFacade,
} from '../../../../../data-access/src/lib/domain/facades-models/fitting-prioritization-facade-interface';
import { of } from 'rxjs';
import { DxoItemDraggingModule } from 'devextreme-angular/ui/nested';
import { ReorderEvent } from 'devextreme/ui/sortable';
import { DxButtonModule, DxListModule, DxMenuModule } from 'devextreme-angular';
import { GlobalConstants } from '../../constants/global-constants';
import { FittingPrioritization } from '../../../../../../toolbelt/data-access/src/lib/domain/fitting-prioritization-types';
import { FittingPrioritizationRowVm } from '../../models/fitting-prioritization-row-vm';
import { FittingPrioritizationReturnCodes } from '../../models/fitting-prioritization-return-codes-types';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { DropdownItem } from '../../../../../../shared/ui/src/lib/models/dropdown-item-types';

describe('FittingPrioritizationComponent', () => {
  let component: FittingPrioritizationComponent;
  let fixture: ComponentFixture<FittingPrioritizationComponent>;

  let facade: IFittingPrioritizationFacade;
  facade = {} as IFittingPrioritizationFacade;
  facade.closeWindow = jest.fn().mockReturnValue(of(true));
  facade.resizeWindowHeight = jest.fn();
  facade.getState = jest.fn().mockReturnValue(of({}));
  facade.getSystems = jest.fn().mockReturnValue(of([]));
  facade.getShapes = jest.fn().mockReturnValue(of([]));
  facade.getFittingTypes = jest.fn().mockReturnValue(of([]));
  facade.getItems = jest.fn().mockReturnValue(of([]));
  facade.reorderFittings = jest.fn().mockReturnValue(of(0));

  localStorage.setItem = jest.fn();
  localStorage.removeItem = jest.fn();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxoItemDraggingModule, DxButtonModule, DxListModule, DxMenuModule],
      declarations: [FittingPrioritizationComponent],
      providers: [{ provide: FITTING_PRIORITIZATION_FACADE_TOKEN, useValue: facade }],
    }).compileComponents();
  
    fixture = TestBed.createComponent(FittingPrioritizationComponent);
    component = fixture.componentInstance;
    facade = TestBed.inject(FITTING_PRIORITIZATION_FACADE_TOKEN);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize values', () => {
    // Arrange
    const state: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: 'system',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: ''
    };
    const systems: SystemInfo[] = [
      {
        name: 'system',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false
      }
    ];
    const shapes = ['shape1', 'shape2'];
    const fittingTypes = ['fittingType1', 'fittingType2'];

    jest.spyOn(facade, 'getState').mockReturnValue(state);
    jest.spyOn(facade, 'getSystems').mockReturnValue(of(systems));
    jest.spyOn(facade, 'getShapes').mockReturnValue(of(shapes));
    jest.spyOn(facade, 'getFittingTypes').mockReturnValue(of(fittingTypes));

    // Act
    component.ngOnInit();

    // Assert
    component.systems$.subscribe((data) => {
      expect(data).toEqual(systems);
    });
    expect(component.selectedSystem).toBe('system');
    component.shapes$.subscribe((data) => {
      data.forEach((shape, index) => {
        expect(shape).toBe(shapes[index]);
      });
    });
    expect(component.selectedShape).toBe('shape1');
    component.fittingTypes$.subscribe((data) => {
      expect(data).toEqual(fittingTypes);
    });
  });

  it('should not initialize values', () => {
    // Arrange
    jest.spyOn(facade, 'getState').mockReturnValue(new SysqueElectricalState());

    // Act
    component.ngOnInit();

    // Assert
    expect(component.selectedSystem).toBe('');
  });

  it('should return add button object with the correct properties', () => {
    // Assert
    const spy = jest.spyOn(console, 'log');

    // Act
    const button = component.addButtonValues;
    button.click();

    // Assert
    expect(button.name).toBe(GlobalConstants.AddComponentButton);
    expect(button.width).toBe('100%');
    expect(button.isBordered).toBeTruthy();
    expect(button.imageSrc).toBe('assets/img/slide_add.png');
    expect(typeof button.click).toBe('function');
    expect(spy).toHaveBeenCalled();
  });

  it('should not handle system change event', () => {
    // Arrange
    const event: DropdownItem = { value: undefined, previousValue: undefined};
    component.selectedSystem = 'system 1';

    // Act
    component.onSystemChanged(event);

    // Assert
    expect(component.selectedSystem).toBe('system 1');
  });

  it('should handle system change event', () => {
    // Arrange
    const event: DropdownItem = { value: 'system 2', previousValue: undefined};
    const shapes = ['shape1', 'shape2'];
    const fittingTypes = ['fittingType1', 'fittingType2'];
    
    component.selectedSystem = 'system 1';
    component.shapes$ = of([]);
    component.fittingTypes$ = of([]);

    jest.spyOn(facade, 'getShapes').mockReturnValue(of(shapes));
    jest.spyOn(facade, 'getFittingTypes').mockReturnValue(of(fittingTypes));

    // Act
    component.onSystemChanged(event);

    // Assert
    expect(component.selectedSystem).toBe('system 2');
    expect(facade.getShapes).toHaveBeenCalledWith(component.selectedSystem);
    expect(facade.getFittingTypes).toHaveBeenCalledWith(component.selectedSystem, component.selectedShape);
  });

  it('should not handle shape change event', () => {
    // Arrange
    const event: DropdownItem = { value: undefined, previousValue: undefined};
    component.selectedShape = 'shape 1';

    // Act
    component.onShapeChanged(event);

    // Assert
    expect(component.selectedShape).toBe('shape 1');
  });

  it('should handle shape change event', () => {
    // Arrange
    const event: DropdownItem = { value: 'shape 2', previousValue: undefined};
    const fittingTypes = ['fittingType1', 'fittingType2'];

    component.selectedSystem = 'system 1';
    component.selectedShape = 'shape 1';
    component.fittingTypes$ = of([]);

    jest.spyOn(facade, 'getFittingTypes').mockReturnValue(of(fittingTypes));

    // Act
    component.onShapeChanged(event);

    // Assert
    expect(component.selectedShape).toBe('shape 2');
    expect(facade.getFittingTypes).toHaveBeenCalledWith(component.selectedSystem, component.selectedShape);
  });

  it('should not handle fitting type change event', () => {
    // Arrange
    const event: DropdownItem = { value: undefined, previousValue: undefined};
    component.selectedFittingType = 'fittingType1';

    // Act
    component.onFittingTypeChanged(event);

    // Assert
    expect(component.selectedFittingType).toBe('fittingType1');
  });

  it('should handle fitting type change event', () => {
    // Arrange
    const event: DropdownItem = { value: 'fittingType2', previousValue: undefined};
    const fittings: FittingPrioritization[] = [
      {
        name: 'fitting1',
        position: '1',
        shape: 'shape1',
        fittingType: 'fittingType1',
      },
      {
        name: 'fitting2',
        position: '2',
        shape: 'shape2',
        fittingType: 'fittingType2',
      }
    ];

    component.selectedSystem = 'system 1';
    component.selectedShape = 'shape 1';
    component.selectedFittingType = 'fittingType1';
    component.fittingPrioritizationRows = [];

    jest.spyOn(facade, 'getItems').mockReturnValue(of(fittings));

    // Act
    component.onFittingTypeChanged(event);

    // Assert
    expect(component.selectedFittingType).toBe('fittingType2');
    expect(facade.getItems).toHaveBeenCalledWith(component.selectedSystem, component.selectedShape);
    expect(component.fittingPrioritizationRows.length).toBe(1);
  });

  it('should close the window', () => {
    // Act
    component.closeWindow();

    // Assert
    expect(facade.closeWindow).toHaveBeenCalled();
  });

  it('should call onWindowResize on the facade with nonAlertHeight and set height and warningMessage when onDismissClick is called', () => {
    // Arrange
    const spy = jest.spyOn(facade, 'resizeWindowHeight');
    component.nonAlertHeight = 100;

    // Act
    component.onDismissClick();

    // Assert
    expect(spy).toHaveBeenCalledWith(component.nonAlertHeight);
    expect(component.warningMessage).toBe('');
  });

  it('should call dragAndDropFromTopToBottom when startIndex is less than endIndex', () => {
    // Arrange
    const fittings: FittingPrioritizationRowVm[] = [
      {
        order: '1',
        label: 'fitting 1',
        index: '0',
        shape: 'Conduit',
        fittingType: 'fittingType1'
      },
      {
        order: '2',
        label: 'fitting 2',
        index: '1',
        shape: 'Conduit',
        fittingType: 'fittingType2'
      },
      {
        label: 'fitting 3',
        order: '3',
        index: '2',
        shape: 'Conduit',
        fittingType: 'fittingType3'
      },
    ];
    component.fittingPrioritizationRows = fittings;
    const eventMock: ReorderEvent = {
      fromIndex: 0,
      toIndex: 2,
      component: undefined,
      element: undefined,
      itemElement: undefined,
      fromComponent: undefined,
      toComponent: undefined,
      dropInsideItem: false,
    };

    // Act
    component.reorderLogic(eventMock);

    // Assert
    expect(component.fittingPrioritizationRows[0].label).toEqual('fitting 2');
    expect(component.fittingPrioritizationRows[1].label).toEqual('fitting 3');
    expect(component.fittingPrioritizationRows[2].label).toEqual('fitting 1');
  });

  it('should call dragAndDropFromBottomToTop when startIndex is greater than endIndex', () => {
    // Arrange
    const fittings: FittingPrioritizationRowVm[] = [
      {
        order: '1',
        label: 'fitting 1',
        index: '0',
        shape: 'Conduit',
        fittingType: 'fittingType1'
      },
      {
        order: '2',
        label: 'fitting 2',
        index: '1',
        shape: 'Conduit',
        fittingType: 'fittingType2'
      },
      {
        label: 'fitting 3',
        order: '3',
        index: '2',
        shape: 'Conduit',
        fittingType: 'fittingType3'
      },
    ];
    component.fittingPrioritizationRows = fittings;
    const eventMock: ReorderEvent = {
      fromIndex: 2,
      toIndex: 0,
      component: undefined,
      element: undefined,
      itemElement: undefined,
      fromComponent: undefined,
      toComponent: undefined,
      dropInsideItem: false,
    };

    // Act
    component.reorderLogic(eventMock);

    // Assert
    expect(component.fittingPrioritizationRows[0].label).toEqual('fitting 3');
    expect(component.fittingPrioritizationRows[1].label).toEqual('fitting 1');
    expect(component.fittingPrioritizationRows[2].label).toEqual('fitting 2');
  });

  it('should toggle selected fitting in visibleInvisibleSystems', () => {
    // Arrange
    const fittings: FittingPrioritizationRowVm[] = [
      {
        order: '1',
        label: 'fitting 1',
        index: '0',
        shape: 'Conduit',
        fittingType: 'fittingType1'
      },
      {
        order: '2',
        label: 'fitting 2',
        index: '1',
        shape: 'Conduit',
        fittingType: 'fittingType2'
      }
    ];
    component.fittingPrioritizationRows = fittings;

    // Act
    component.toggleSelected('1');

    // Assert
    expect(component.fittingPrioritizationRows[0].selected).toBeFalsy();
    expect(component.fittingPrioritizationRows[1].selected).toBeTruthy();
  });

  it('should return "banded-background-selected" when position is odd and row is selected', () => {
    // Arrange
    const fittings: FittingPrioritizationRowVm[] = [
      {
        order: '1',
        label: 'fitting 1',
        index: '1',
        shape: 'Conduit',
        fittingType: 'fittingType1'
      }
    ];
    component.fittingPrioritizationRows = fittings;

    // Act
    const result = component.getRowClass({ index: '1', selected: true });

    // Assert
    expect(result).toBe(GlobalConstants.BANDED_BACKGROUND_SELECTED);
  });

  it('should return "banded-background-unselected" when position is odd and row is not selected', () => {
    // Arrange
    const fittings: FittingPrioritizationRowVm[] = [
      {
        order: '1',
        label: 'fitting 1',
        index: '1',
        shape: 'Conduit',
        fittingType: 'fittingType1'
      }
    ];
    component.fittingPrioritizationRows = fittings;

    // Act
    const result = component.getRowClass({ index: '1', selected: false });

    // Assert
    expect(result).toBe(GlobalConstants.BANDED_BACKGROUND_UNSELECTED);
  });

  it('should return "unbanded-background-selected" when position is even and row is selected', () => {
    // Arrange
    const fittings: FittingPrioritizationRowVm[] = [
      {
        order: '1',
        label: 'fitting 1',
        index: '1',
        shape: 'Conduit',
        fittingType: 'fittingType1'
      },
      {
        order: '1',
        label: 'fitting 2',
        index: '2',
        shape: 'Conduit',
        fittingType: 'fittingType1'
      }
    ];
    component.fittingPrioritizationRows = fittings;

    // Act
    const result = component.getRowClass({ index: '2', selected: true });

    // Assert
    expect(result).toBe(GlobalConstants.UNBANDED_BACKGROUND_SELECTED);
  });

  it('should return "unbanded-background-unselected" when position is even and row is not selected', () => {
    // Arrange
    const fittings: FittingPrioritizationRowVm[] = [
      {
        order: '1',
        label: 'fitting 1',
        index: '1',
        shape: 'Conduit',
        fittingType: 'fittingType1'
      },
      {
        order: '1',
        label: 'fitting 2',
        index: '2',
        shape: 'Conduit',
        fittingType: 'fittingType1'
      }
    ];
    component.fittingPrioritizationRows = fittings;

    // Act
    const result = component.getRowClass({ index: '2', selected: false });

    // Assert
    expect(result).toBe(GlobalConstants.UNBANDED_BACKGROUND_UNSELECTED);
  });

  it('should revert changes when buton Revert clicked', () => {
    // Arrange
    const fittings: FittingPrioritization[] = [
      {
        name: 'fitting1',
        position: '1',
        shape: 'shape1',
        fittingType: 'fittingType1',
      },
      {
        name: 'fitting2',
        position: '2',
        shape: 'shape2',
        fittingType: 'fittingType2',
      }
    ];

    component.selectedSystem = 'system 1';
    component.selectedShape = 'shape 1';
    component.selectedFittingType = 'fittingType1';
    component.fittingPrioritizationRows = [];

    jest.spyOn(facade, 'getItems').mockReturnValue(of(fittings));

    // Act
    component.revertChanges();

    // Assert
    expect(facade.getItems).toHaveBeenCalledWith(component.selectedSystem, component.selectedShape);
    expect(component.fittingPrioritizationRows.length).toBe(1);
  });

  it('should save changes with Success code when buton Save clicked', () => {
    // Arrange
    const items: FittingPrioritization[] = [
      {
        name: 'fitting 1',
        position: '1',
        shape: 'Conduit',
        fittingType: 'fittingType1',
      }
    ];

    component.selectedSystem = 'system 1';
    component.selectedShape = 'Conduit';
    component.selectedFittingType = 'fittingType1';
    component.fittingPrioritizationRows = [
      {
        order: '1',
        label: 'fitting 1',
        index: '1',
        shape: 'Conduit',
        fittingType: 'fittingType1',
        selected: true
      }
    ];

    jest.spyOn(facade, 'reorderFittings').mockReturnValue(FittingPrioritizationReturnCodes.Success);
    jest.spyOn(component, 'onDismissClick');

    // Act
    component.saveOrder();

    // Assert
    expect(facade.reorderFittings).toHaveBeenCalledWith(items, component.selectedSystem, component.selectedShape);
    expect(component.fittingPrioritizationRows[0].selected).toBeFalsy();
  });

  it('should save changes with Failed code when buton Save clicked', fakeAsync(() => {
    // Arrange
    const fittings: FittingPrioritization[] = [
      {
        name: 'fitting1',
        position: '1',
        shape: 'shape1',
        fittingType: 'fittingType1',
      },
      {
        name: 'fitting2',
        position: '2',
        shape: 'shape2',
        fittingType: 'fittingType1',
      }
    ];

    component.selectedSystem = 'system 1';
    component.selectedShape = 'shape 1';
    component.selectedFittingType = 'fittingType1';
    component.fittingPrioritizationRows = [];

    jest.spyOn(facade, 'getItems').mockReturnValue(of(fittings));
    jest.spyOn(facade, 'reorderFittings').mockReturnValue(FittingPrioritizationReturnCodes.Failed);
    jest.spyOn(component, 'onDismissClick');
    
    // Act
    component.saveOrder();

    // Assert
    expect(facade.resizeWindowHeight).toHaveBeenCalledWith(component.alertHeight);
    expect(component.warningMessage).toEqual(GlobalConstants.ReorderingFittingsFailed);
    expect(component.showWarning).toBeTruthy();
    expect(component.alertType).toEqual(AlertType.Warning);

    tick(5000);
    
    expect(component.onDismissClick).toHaveBeenCalled();
  }));
});
