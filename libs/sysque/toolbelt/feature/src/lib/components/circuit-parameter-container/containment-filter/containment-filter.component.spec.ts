//TODO UI-UX THIS IS NOT USED NOW, WILL BE DELETED UNTIL RELEASE IF NOT USED UNTIL THEN

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ContainmentFilterComponent } from './containment-filter.component';
import { ContainmentsInfo } from '../../../models/containtment-info';

describe('ContainmentFilterComponent', () => {
  let component: ContainmentFilterComponent;
  let fixture: ComponentFixture<ContainmentFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContainmentFilterComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContainmentFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with three conduit values', () => {
    expect(component.containments).toEqual(['containment1', 'containment2', 'containment3']);
  });
  it('should initialize with three circuit values', () => {
    expect(component.circuits).toEqual(['circuit1', 'circuit2', 'circuit3']);
  });

  it('should update containmentName when onContainmentValueChanged is called', () => {
    const event = { value: 'test event' };
    component.onContainmentValueChanged(event);
    expect(component.containmentName).toEqual(event.value);
  });

  it('should update circuitName when onCircuitValueChanged is called', () => {
    const event = { value: 'test circuit' };
    component.onCircuitValueChanged(event);
    expect(component.circuitName).toEqual('test circuit');
  });

  it('should log the event when onAddContainment is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onAddContainment(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should update containmentTxtFrom when onFocusFromOutEvent is called', () => {
    const event = { target: { value: 'test value' } };
    component.onFocusFromOutEvent(event);
    expect(component.containmentTxtFrom).toEqual('test value');
  });

  it('should update containmentTxtTo when onFocusToOutEvent is called', () => {
    const event = { target: { value: 'test value' } };
    component.onFocusToOutEvent(event);
    expect(component.containmentTxtTo).toEqual('test value');
  });

  it('should add a new containment to the containment list', () => {
    // Arrange
    component.containmentList = [];
    const containments: ContainmentsInfo[] = [
      {
        containmentFrom: '1',
        containmentTo: '2',
        circuitName: 'test circuit',
      },
    ];

    component.containmentTxtFrom = '1';
    component.containmentTxtTo = '2';
    component.circuitName = 'test circuit';


    // Act
    component.saveContainment(null);

    // Assert
    expect(component.containmentList).toEqual(containments)
  });
});
