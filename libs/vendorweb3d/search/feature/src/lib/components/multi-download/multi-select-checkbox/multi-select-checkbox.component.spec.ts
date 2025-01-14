import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiSelectCheckboxComponent } from './multi-select-checkbox.component';
import { DxCheckBoxModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

describe('MultiSelectCheckboxComponent', () => {
  let component: MultiSelectCheckboxComponent;
  let fixture: ComponentFixture<MultiSelectCheckboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MultiSelectCheckboxComponent],
      imports: [DxCheckBoxModule],
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiSelectCheckboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
