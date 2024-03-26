/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemManagerComponent } from './system-manager.component';
import { SYSTEM_MANAGER_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';
import { of } from 'rxjs';
import { SystemManagerRowVm } from '../../models/system-manager-row-vm';
import { ContainmentTypes } from '../../../../../../shared/ui/src/lib/enums/containment-items';
import { SystemManagerInfo } from '../../models/system-manager-model';

describe('SystemManagerComponent', () => {
  let component: SystemManagerComponent;
  let fixture: ComponentFixture<SystemManagerComponent>;
  let systemManagerFacade: any;
  let event: Event;

  beforeEach(() => {
    systemManagerFacade = {
      showWindow: jest.fn(),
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
    component.data = new SystemManagerInfo();
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('1', 'Shape1', false, 'System1', '1')
    ]
    event = new Event('click');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call systemManagerFacade.showWindow when ngOnInit is called', () => {
    const spy = jest.spyOn(systemManagerFacade, 'showWindow');
    jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should call systemManagerFacade.getVisibleInvisibleSystems and set listDataSource when ngOnInit is called', () => {
    const response = [
      { id: 1, name: 'System 1', systemShape: 'test' },
      { id: 2, name: 'System 2', systemShape: 'test' },
    ];
    jest.spyOn(systemManagerFacade, 'showWindow');
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems').mockReturnValue(of(response));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(component.visibleInvisibleSystems).toEqual([
      { index: '0', label: 'System 1', order: 1, shape: 'test', switchValue: false },
      { index: '1', label: 'System 2', order: 2, shape: 'test', switchValue: false },
    ]);
  });

  it('should set title to "All Systems" and specificItems to false when item name is "All Systems"', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', ContainmentTypes.LadderCableTray),
    ];
    component.handleItemClick({ itemData: { name: 'All Systems' } });

    expect(component.title).toBe('All Systems');
    expect(component.specificItems).toBe(false);
  });

  it('should set title to item name and specificItems to true when item name is not "All Systems"', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', ContainmentTypes.LadderCableTray),
    ];
    component.handleItemClick({ itemData: { name: 'Shape1' } });

    expect(component.title).toBe('Shape1');
    expect(component.specificItems).toBe(true);
    expect(component.specificMenuSystems).toEqual([new SystemManagerRowVm('System1', 'Shape1')]);
  });

  it('should include systems with shape in ContainmentTypes when item name is "Containment"', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', ContainmentTypes.LadderCableTray),
    ];
    component.handleItemClick({ itemData: { name: 'Containment' } });

    expect(component.title).toBe('Containment');
    expect(component.specificItems).toBe(true);
    expect(component.specificMenuSystems).toEqual([
      new SystemManagerRowVm('System3', ContainmentTypes.LadderCableTray),
    ]);
  });

  it('should set specificMenuSystems to empty array when no systems have matching shape', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', ContainmentTypes.LadderCableTray),
    ];
    component.handleSubItemClick(event, 'test');

    expect(component.specificItems).toBe(true);
    expect(component.specificMenuSystems).toEqual([]);
  });

  it('should add "All Systems" to menuItems', () => {
    component.getShapes();
    expect(component.menuItems[0].name).toEqual('All Systems');
  });

  it('should add unique system shapes to menuItems', () => {
    component.menuItems = [];
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', 'Shape1'),
    ];
    component.getShapes();
    const shapeNames = component.menuItems.map(item => item.name);
    expect(shapeNames).toEqual(['All Systems', 'Shape1', 'Shape2']);
  });

  it('should add containment types as subItems of "Containment"', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', ContainmentTypes.LadderCableTray),
      new SystemManagerRowVm('System2', ContainmentTypes.ChannelCableTray),
    ];
    component.getShapes();
    const containmentItem = component.menuItems.find(item => item.name === 'Containment');
    expect(containmentItem?.subItems).toEqual([ContainmentTypes.LadderCableTray, ContainmentTypes.ChannelCableTray]);
  });

  it('should not add duplicate containment types to "Containment"', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', ContainmentTypes.LadderCableTray),
      new SystemManagerRowVm('System2', ContainmentTypes.LadderCableTray),
    ];
    component.getShapes();
    const containmentItem = component.menuItems.find(item => item.name === 'Containment');
    expect(containmentItem?.subItems).toEqual([ContainmentTypes.LadderCableTray]);
  });

  it('should emit the close event', () => {
    jest.spyOn(component.close, 'emit');
    component.closeWindow();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should add systemChecked to systemsChecked array when onRowCheckedChange is called', () => {
    const systemChecked = 'Test System';
    component.onRowCheckedChange(systemChecked);
    expect(component.systemsChecked).toContain(systemChecked);
  });

  it('should set exportButtonClicked to true when onExportClick is called', () => {
    component.exportButtonClicked = false;
    component.onExportClick();
    expect(component.exportButtonClicked).toBe(true);
  });

  it('should set exportButtonClicked to false when onCancelRequestClick is called', () => {
    component.onCancelRequestClick();
    expect(component.exportButtonClicked).toBe(false);
  });

  it('should set isChecked to true when onCheckboxChange is called with event.target.checked as true', () => {
    const event = { target: { checked: true } } as unknown as Event;
    component.onCheckboxChange(event as unknown as Event);
    expect(component.isChecked).toBe(true);
  });

  it('should set isChecked to false when onCheckboxChange is called with event.target.checked as false', () => {
    const event = { target: { checked: false } } as unknown as Event;
    component.onCheckboxChange(event as unknown as Event);
    expect(component.isChecked).toBe(false);
  });
});