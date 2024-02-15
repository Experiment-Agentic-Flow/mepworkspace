import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ContainmentFilterComponent } from './containment-filter.component';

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

  it('should log the event when called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onContainmentValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the event when called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onCircuitValueChanged(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });

  it('should log the event when onAddContainment is called', () => {
    const event = 'test event';
    jest.spyOn(console, 'log');
    component.onAddContainment(event);
    expect(console.log).toHaveBeenCalledWith(event);
  });
});
