/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Subscription, of } from 'rxjs';
import { SelectSystemComponent } from './select-system.component';
import {
  ISelectSystemFacade,
  SELECT_SYSTEM_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/select-system-facade-interface';
import { TestBed } from '@angular/core/testing';
import { GlobalConstants } from '../../constants/global-constants';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SystemInfo } from '../../../../../../toolbelt/data-access/src/lib/domain/system-info';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MockComponent } from 'ng-mocks';
import { SysqueSelectBoxComponent } from '../../../../../../shared/ui/src/lib/components/sysque-select-box';

describe('SelectSystemComponent', () => {
  let component: SelectSystemComponent;
  let facade = {} as ISelectSystemFacade;
  let cd: ChangeDetectorRef;
  facade.getSystemState = jest
    .fn()
    .mockReturnValue({ selectedSystem: 'test', systemList: [{ name: 'System 1' }, { name: 'System 2' }] });
  facade.selectManageMode = jest.fn().mockReturnValue(of(true));
  facade.selectSystemInfo = jest.fn().mockReturnValue(of([{ name: 'System 1' }, { name: 'System 2' }]));
  facade.updateSystemInfo = jest.fn();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectSystemComponent, MockComponent(SysqueSelectBoxComponent)],
      imports: [CommonModule, FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: SELECT_SYSTEM_FACADE_TOKEN, useValue: facade },
        {
          provide: ChangeDetectorRef,
          useValue: {
            detectChanges: () => {
              jest.fn();
            },
          },
        },
      ],
    }).compileComponents();

    cd = TestBed.inject(ChangeDetectorRef);
    component = new SelectSystemComponent(facade, cd);
    component.placeholder = 'System';
    component.showClearButton = true;
    component.disabled = false;
    component.key = 'name';
    component.selectedSystem = 'test';
    component.isManageModeSubscription = new Subscription();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call calculateMaxWidth on ngAfterViewInit', () => {
    // Arrange
    component.panelName = 'systemPanel';
    component.systemList = [{ name: 'Test Panel' } as SystemInfo];

    // Mock panelDxSelectBox.instance with element and getBoundingClientRect functions
    component.selectBox = {
      getSelectBoxWidth: jest.fn(() => ({
        width: 500,
      })),
    } as any; // Cast as `any` to bypass strict type checks if necessary

    jest.spyOn(component, 'calculateMaxWidth');

    // Act: Trigger ngOnInit
    component.ngAfterViewInit();

    // Assert
    expect(component.calculateMaxWidth).toHaveBeenCalled();
  });

  it('should emit a value', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(null);
    expect(spy).toHaveBeenLastCalledWith(null);
  });

  it('should initialize and set properties correctly', () => {
    const systems = [{ name: 'System 1' }, { name: 'System 2' }];
    const eventSpy = jest.spyOn(window, 'addEventListener');
    component.panelName = 'systemPanel';
    component.ngOnInit();

    expect(facade.selectManageMode).toHaveBeenCalled();
    expect(component.isManageMode$).toBeTruthy();
    expect(component.isManageModeSubscription).toBeTruthy();
    expect(component.width).toBe('-webkit-fill-available');
    expect(eventSpy).toHaveBeenCalledWith('storage', expect.any(Function));
    expect(facade.getSystemState).toHaveBeenCalled();
    expect(component.selectedSystem).toBe('test');
    expect(component.systemState).toEqual({ selectedSystem: 'test', systemList: systems });
    expect(component.systemList).toEqual(systems);
  });

  it('should emit a value when onValueChanged is called', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged('test');
    expect(spy).toHaveBeenCalledWith('test');
  });

  it('should set width to 323px for addFittingPanel', () => {
    component.panelName = 'addFittingPanel';
    component.setWidth();
    expect(component.width).toBe('323px');
  });

  it('should set width to 490px for manageModePanel', () => {
    component.panelName = 'manageModePanel';
    component.setWidth();
    expect(component.width).toBe('490px');
  });

  it('should set width to -webkit-fill-available for systemPanel', () => {
    component.panelName = 'systemPanel';
    component.setWidth();
    expect(component.width).toBe('-webkit-fill-available');
  });

  it('should set width to 323px for unknown panelName', () => {
    component.panelName = 'unknownPanel';
    component.setWidth();
    expect(component.width).toBe('323px');
  });

  it('should unsubscribe from isManageMode$ when component is destroyed', () => {
    const spy = jest.spyOn(component.isManageModeSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should handle SYSTEM_STATE storage event', () => {
    const event = {
      key: GlobalConstants.SYSTEM_STATE,
      newValue: JSON.stringify({ selectedSystem: 'newTest' }),
    } as StorageEvent;
    component.handleStorageEvent(event);
    expect(component.selectedSystem).toBe('newTest');
  });

  it('should not update selectedSystem if it is the same as the new value', () => {
    const event = {
      key: GlobalConstants.SYSTEM_STATE,
      newValue: JSON.stringify({ selectedSystem: 'test' }),
    } as StorageEvent;
    component.handleStorageEvent(event);
    expect(component.selectedSystem).toBe('test');
  });

  it('should update systemInfo$ when SYSQUE_ELECTRICAL_STATE_KEY event is triggered', () => {
    const testSystemList = { systemList: ['System1', 'System2'] };
    component.systemList = [{ name: 'test' }] as SystemInfo[];
    const event = new StorageEvent('storage', {
      key: GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      newValue: JSON.stringify(testSystemList),
    });

    component.handleStorageEvent(event);

    component.systemInfo$.subscribe((data) => {
      expect(data).toEqual(testSystemList.systemList);
    });
  });
});
