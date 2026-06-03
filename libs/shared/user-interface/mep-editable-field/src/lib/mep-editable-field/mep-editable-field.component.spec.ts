import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MepEditableFieldComponent } from './mep-editable-field.component';

describe('MepEditableFieldComponent', () => {
  let component: MepEditableFieldComponent;
  let fixture: ComponentFixture<MepEditableFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MepEditableFieldComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MepEditableFieldComponent);
    component = fixture.componentInstance;
    // Set required input BEFORE detectChanges
    fixture.componentRef.setInput('fieldValue', '');
    fixture.detectChanges();
  });

  describe('onInputBlur', () => {
    it('should emit onSave with current inputValue when input loses focus', () => {
      const onSaveSpy = jest.spyOn(component.onSave, 'emit');
      const testValue = 'test input value';
      component.inputValue.set(testValue);

      component.onInputBlur();

      expect(onSaveSpy).toHaveBeenCalledWith(testValue);
    });

    it('should emit toggleEditing with false after blur', () => {
      const toggleEditingSpy = jest.spyOn(component.toggleEditing, 'emit');
      component.isEditing.set(true);

      component.onInputBlur();

      expect(toggleEditingSpy).toHaveBeenCalledWith(false);
    });

    it('should keep inputValue unchanged after blur', () => {
      const originalFieldValue = 'original value';
      fixture.componentRef.setInput('fieldValue', originalFieldValue);
      fixture.detectChanges();

      component.inputValue.set('modified value');
      expect(component.inputValue()).toBe('modified value');

      component.onInputBlur();

      expect(component.inputValue()).toBe('modified value');
    });
  });

  describe('onInputKeydown()', () => {
    it('should emit onSave when Enter key is pressed', () => {
      const onSaveSpy = jest.spyOn(component.onSave, 'emit');
      const testValue = 'saved value';
      component.inputValue.set(testValue);
      const event = new KeyboardEvent('keydown', { key: 'Enter' });

      component.onInputKeydown(event);

      expect(onSaveSpy).toHaveBeenCalledWith(testValue);
    });

    it('should emit onCancel when Escape key is pressed', () => {
      const onCancelSpy = jest.spyOn(component.onCancel, 'emit');
      const event = new KeyboardEvent('keydown', { key: 'Escape' });

      component.onInputKeydown(event);

      expect(onCancelSpy).toHaveBeenCalled();
    });

    it('should set isEditing to false when Escape is pressed', () => {
      component.isEditing.set(true);
      expect(component.isEditing()).toBe(true);
      const event = new KeyboardEvent('keydown', { key: 'Escape' });

      component.onInputKeydown(event);

      expect(component.isEditing()).toBe(false);
    });

    it('should emit toggleEditing with false when Escape is pressed', () => {
      const toggleEditingSpy = jest.spyOn(component.toggleEditing, 'emit');
      component.isEditing.set(true);
      const event = new KeyboardEvent('keydown', { key: 'Escape' });

      component.onInputKeydown(event);

      expect(toggleEditingSpy).toHaveBeenCalledWith(false);
    });

    it('should reset inputValue to fieldValue when Escape is pressed', () => {
      const originalFieldValue = 'original value';
      fixture.componentRef.setInput('fieldValue', originalFieldValue);
      fixture.detectChanges();

      component.inputValue.set('modified value');
      expect(component.inputValue()).toBe('modified value');

      const event = new KeyboardEvent('keydown', { key: 'Escape' });

      component.onInputKeydown(event);

      expect(component.inputValue()).toBe(originalFieldValue);
    });

    it('should do nothing when other keys are pressed', () => {
      const onSaveSpy = jest.spyOn(component.onSave, 'emit');
      const onCancelSpy = jest.spyOn(component.onCancel, 'emit');
      const event = new KeyboardEvent('keydown', { key: 'a' });

      component.onInputKeydown(event);

      expect(onSaveSpy).not.toHaveBeenCalled();
      expect(onCancelSpy).not.toHaveBeenCalled();
    });
  });

  describe('onEditButtonClick()', () => {
    it('should start editing when not already editing', () => {
      const toggleEditingSpy = jest.spyOn(component.toggleEditing, 'emit');
      expect(component.isEditing()).toBe(false);

      component.onEditButtonClick();

      expect(component.isEditing()).toBe(true);
      expect(toggleEditingSpy).toHaveBeenCalledWith(true);
    });

    it('should not start editing when already editing', () => {
      component.isEditing.set(true);
      const toggleEditingSpy = jest.spyOn(component.toggleEditing, 'emit');

      component.onEditButtonClick();

      expect(toggleEditingSpy).not.toHaveBeenCalled();
    });

    it('should set inputFieldWidth with minimum value of 280 when starting editing', () => {
      component.fieldValueElementRef = undefined;
      expect(component.inputFieldWidth()).toBe(0);

      component.onEditButtonClick();

      expect(component.inputFieldWidth()).toBe(280);
    });

    it('should use calculated width when fieldValue element is wider than 280px', () => {
      const mockDiv = document.createElement('div');
      jest.spyOn(mockDiv, 'getBoundingClientRect').mockReturnValue({ width: 300 } as DOMRect);
      component.fieldValueElementRef = { nativeElement: mockDiv };

      component.onEditButtonClick();

      expect(component.inputFieldWidth()).toBe(308); // 300 + 8 padding
    });

    it('should keep minimum width of 280 when fieldValue element is smaller', () => {
      const mockDiv = document.createElement('div');
      jest.spyOn(mockDiv, 'getBoundingClientRect').mockReturnValue({ width: 200 } as DOMRect);
      component.fieldValueElementRef = { nativeElement: mockDiv };

      component.onEditButtonClick();

      expect(component.inputFieldWidth()).toBe(280); // minimum of 280, no update
    });

    it('should use maxWidth directly when it is provided, ignoring element width', () => {
      // Arrange
      fixture.componentRef.setInput('maxWidth', 500);
      fixture.detectChanges();
      const mockDiv = document.createElement('div');
      jest.spyOn(mockDiv, 'getBoundingClientRect').mockReturnValue({ width: 400 } as DOMRect);
      component.fieldValueElementRef = { nativeElement: mockDiv };

      // Act
      component.onEditButtonClick();

      // Assert: maxWidth (500) is used, element measurement is never consulted
      expect(component.inputFieldWidth()).toBe(500);
      expect(mockDiv.getBoundingClientRect).not.toHaveBeenCalled();
    });

    it('should not fall back to element measurement when maxWidth is provided and smaller than element', () => {
      // Arrange — maxWidth smaller than what getBoundingClientRect would return
      fixture.componentRef.setInput('maxWidth', 100);
      fixture.detectChanges();
      const mockDiv = document.createElement('div');
      jest.spyOn(mockDiv, 'getBoundingClientRect').mockReturnValue({ width: 600 } as DOMRect);
      component.fieldValueElementRef = { nativeElement: mockDiv };

      // Act
      component.onEditButtonClick();

      // Assert: explicit maxWidth (100) wins, no element measurement
      expect(component.inputFieldWidth()).toBe(100);
      expect(mockDiv.getBoundingClientRect).not.toHaveBeenCalled();
    });

    it('should select input text after a delay when starting editing', () => {
      jest.useFakeTimers();
      const mockInput = document.createElement('input');
      const selectSpy = jest.spyOn(mockInput, 'select');
      component.inputElementRef = { nativeElement: mockInput };

      component.onEditButtonClick();
      jest.runAllTimers();

      expect(selectSpy).toHaveBeenCalled();

      // Cleanup
      jest.useRealTimers();
    });
  });

  describe('constructor and initialization', () => {
    it('should initialize inputValue with fieldValue from input', () => {
      const fieldValue = 'initial field value';
      const newFixture = TestBed.createComponent(MepEditableFieldComponent);
      const newComponent = newFixture.componentInstance;

      newFixture.componentRef.setInput('fieldValue', fieldValue);
      newFixture.detectChanges();

      expect(newComponent.inputValue()).toBe(fieldValue);
    });

    it('should update inputValue when fieldValue changes', () => {
      const initialFieldValue = 'initial';
      fixture.componentRef.setInput('fieldValue', initialFieldValue);
      fixture.detectChanges();

      const updatedFieldValue = 'updated';

      fixture.componentRef.setInput('fieldValue', updatedFieldValue);
      fixture.detectChanges();

      expect(component.inputValue()).toBe(updatedFieldValue);
    });
  });
});
