/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemManagerComponent } from './system-manager.component';
import { SYSTEM_MANAGER_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { of } from 'rxjs';

describe('SystemManagerComponent', () => {
  let component: SystemManagerComponent;
  let fixture: ComponentFixture<SystemManagerComponent>;
  let systemManagerFacade: any;

  beforeEach(() => {
    systemManagerFacade = {
      showWindow: jest.fn(),
      getDisplayUnits: jest.fn(),
      getDisplayUnitsFromStore: jest.fn().mockReturnValue(of(1)),
      getVisibleInvisibleSystems: jest.fn().mockReturnValue(of([])),
    };

    TestBed.configureTestingModule({
      declarations: [SystemManagerComponent],
      providers: [{ provide: SYSTEM_MANAGER_FACADE_TOKEN, useValue: systemManagerFacade }],
    }).compileComponents();

    systemManagerFacade = TestBed.inject(SYSTEM_MANAGER_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should call systemManagerFacade.showWindow when ngOnInit is called', () => {
    const spy = jest.spyOn(systemManagerFacade, 'showWindow');
    jest.spyOn(systemManagerFacade, 'getDisplayUnits');
    jest.spyOn(systemManagerFacade, 'getDisplayUnitsFromStore').mockReturnValue(of(1));
    jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should call systemManagerFacade.getDisplayUnit and set unitType when ngOnInit is called', () => {
    jest.spyOn(systemManagerFacade, 'showWindow');
    const spy = jest.spyOn(systemManagerFacade, 'getDisplayUnits');
    const selectorSpy = jest.spyOn(systemManagerFacade, 'getDisplayUnitsFromStore').mockReturnValue(of(1));
    jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(selectorSpy).toHaveBeenCalled();
    expect(component.unitType).toEqual('Imperial');
  });

  it('should call systemManagerFacade.getVisibleInvisibleSystems and set listDataSource when ngOnInit is called', () => {
    const response = [
      { id: 1, name: 'System 1' },
      { id: 2, name: 'System 2' },
    ];
    jest.spyOn(systemManagerFacade, 'showWindow');
    jest.spyOn(systemManagerFacade, 'getDisplayUnits');
    jest.spyOn(systemManagerFacade, 'getDisplayUnitsFromStore').mockReturnValue(of(1));
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems').mockReturnValue(of(response));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(component.listDataSource).toEqual([
      { index: 1, label: 'System 1', order: 1, switchValue: false, dragButtonVisible: false },
      { index: 2, label: 'System 2', order: 2, switchValue: false, dragButtonVisible: false },
    ]);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct initial properties', () => {
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe('test message for system manager dialog');
  });

  it('should call showWindow on the facade when ngOnInit is called', () => {
    component.ngOnInit();

    expect(systemManagerFacade.showWindow).toHaveBeenCalled();
  });

  it('should handle itemRendered correctly', () => {
    jest.spyOn(systemManagerFacade, 'showWindow');
    jest.spyOn(systemManagerFacade, 'getDisplayUnits');
    jest.spyOn(systemManagerFacade, 'getDisplayUnitsFromStore').mockReturnValue(of(1));
    jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    const mockEvent = {
      itemData: { index: 0, dragButtonVisible: false },
      itemIndex: 5,
      itemElement: {
        children: [{}, { style: { visibility: 'visible' } }],
        onmouseenter: null,
        onmouseleave: null,
      },
    };

    component.itemRendered(mockEvent);

    expect(mockEvent.itemData.index).toBe(mockEvent.itemIndex);
    expect(mockEvent.itemElement.children[1].style.visibility).toBe('hidden');
    expect(typeof mockEvent.itemElement.onmouseenter).toBe('function');
    expect(typeof mockEvent.itemElement.onmouseleave).toBe('function');
  });
});
