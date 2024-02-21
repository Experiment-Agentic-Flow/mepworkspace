import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTraySystemComponent } from './cable-tray-system.component';
import { DxSelectBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('CableTraySystemComponent', () => {
  let component: CableTraySystemComponent;
  let fixture: ComponentFixture<CableTraySystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTraySystemComponent],
      imports: [DxSelectBoxModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTraySystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should emit updateIsClearance event when onCableTraytValueChanged is called', () => {
    // Arrange
    const event = { detail: 'test value' };
    const emitSpy = jest.spyOn(component.updateIsClearance, 'emit');
    // Act
    component.onCableTraytValueChanged(event);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith(event.detail);
  });
  it('should emit project value when onProjectValueChanged is called', () => {
    // Arrange
    const event = { value: 'test value' };
    const emitSpy = jest.spyOn(component.onProjectChanged, 'emit');

    // Act
    component.onProjectValueChanged(event);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith(event.value);
  });
  it('should emit the correct value when onWireFillSpecValueChanged is called', () => {
    // Arrange
    const event = { value: 'test value' };
    const emitSpy = jest.spyOn(component.onWireFillChanged, 'emit');
    // Act
    component.onWireFillSpecValueChanged(event);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith('test value');
  });
  it('should emit numberBoxItemsChanged event with correct values', () => {
    // Arrange
    const event = { target: { value: 'test value' } };
    const textLabel = 'test label';
    const emitSpy = jest.spyOn(component.numberBoxItemsChnaged, 'emit');
    // Act
    component.onFocusOutEvent(event, textLabel);

    // Assert
    expect(component.numberBoxItems).toEqual({ label: textLabel, value: event.target.value, isMetric: false });
    expect(emitSpy).toHaveBeenCalledWith(component.numberBoxItems);
  });

  it('should emit updateIsClearance event when onCableTraytValueChanged is calledaa', () => {
    // Arrange
    const event = { detail: 'test value' };
    const emitSpy = jest.spyOn(component.updateIsClearance, 'emit');
    // Act
    component.onCableTraytValueChanged(event);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith(event.detail);
  });
});
