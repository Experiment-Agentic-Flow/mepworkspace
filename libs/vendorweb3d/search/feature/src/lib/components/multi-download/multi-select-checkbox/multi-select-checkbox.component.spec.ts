import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiSelectCheckboxComponent } from './multi-select-checkbox.component';
import { DxCheckBoxModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/check_box';
import { SimpleChange, provideZoneChangeDetection } from '@angular/core';

describe('MultiSelectCheckboxComponent', () => {
  let component: MultiSelectCheckboxComponent;
  let fixture: ComponentFixture<MultiSelectCheckboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MultiSelectCheckboxComponent],
      imports: [DxCheckBoxModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MultiSelectCheckboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('should set isDisabled to true when selectionState is false and isMaxSelectionReached is true', () => {
      component.ngOnChanges({
        selectionState: new SimpleChange(null, false, false),
        isMaxSelectionReached: new SimpleChange(null, true, false),
      });

      expect(component.isDisabled).toBe(true);
    });

    it('should set isDisabled to false when selectionState is true and isMaxSelectionReached is true', () => {
      component.ngOnChanges({
        selectionState: new SimpleChange(null, true, false),
        isMaxSelectionReached: new SimpleChange(null, true, false),
      });

      expect(component.isDisabled).toBe(false);
    });

    it('should set isDisabled to false when selectionState is false and isMaxSelectionReached is false', () => {
      component.ngOnChanges({
        selectionState: new SimpleChange(null, false, false),
        isMaxSelectionReached: new SimpleChange(null, false, false),
      });

      expect(component.isDisabled).toBe(false);
    });

    it('should set isDisabled to false when selectionState is null', () => {
      component.ngOnChanges({
        selectionState: new SimpleChange(null, null, false),
        isMaxSelectionReached: new SimpleChange(null, true, false),
      });

      expect(component.isDisabled).toBe(false);
    });
  });

  it('should emit checkboxChanged when handleCheckboxClick is called', () => {
    const emitSpy = jest.spyOn(component.checkboxChanged, 'emit');

    const mockEvent: ValueChangedEvent = {
      value: true,
      component: null,
      element: null,
      event: null,
    };

    component.handleCheckboxClick(mockEvent);

    expect(emitSpy).toHaveBeenCalledWith(true);
  });
});
