import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, provideZoneChangeDetection } from '@angular/core';
import { AddCustomPropertyComponent } from './add-custom-property.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';

describe('AddCustomPropertyComponent', () => {
  let component: AddCustomPropertyComponent;
  let fixture: ComponentFixture<AddCustomPropertyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AddCustomPropertyComponent,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    })
      .overrideComponent(AddCustomPropertyComponent, {
        set: { changeDetection: ChangeDetectionStrategy.Default },
      })
      .compileComponents();

    fixture = TestBed.createComponent(AddCustomPropertyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have empty property name control', () => {
      expect(component.propertyNameControl.value).toBe('');
    });

    it('should have dropdown closed', () => {
      expect(component.dropdownOpen).toBe(false);
    });

    it('should have descriptive as default selected option', () => {
      expect(component.selectedOption).toBe(component.typeOptions[0]);
      expect(component.selectedOption.key).toBe('descriptive');
    });

    it('should have five type options', () => {
      expect(component.typeOptions.length).toBe(5);
      expect(component.typeOptions.map((o) => o.key)).toEqual(['descriptive', 'area', 'count', 'length', 'volume']);
    });
  });

  describe('propertyNameControl validation', () => {
    it('should be invalid when empty', () => {
      component.propertyNameControl.setValue('');
      expect(component.propertyNameControl.invalid).toBe(true);
    });

    it('should be valid with a normal name', () => {
      component.propertyNameControl.setValue('Wall Height');
      expect(component.propertyNameControl.valid).toBe(true);
    });

    it('should be valid with any characters including commas', () => {
      component.propertyNameControl.setValue('Wall,Height');
      expect(component.propertyNameControl.valid).toBe(true);
    });
  });

  describe('toggleDropdown', () => {
    it('should open dropdown when closed', () => {
      component.dropdownOpen = false;
      component.toggleDropdown();
      expect(component.dropdownOpen).toBe(true);
    });

    it('should close dropdown when open', () => {
      component.dropdownOpen = true;
      component.toggleDropdown();
      expect(component.dropdownOpen).toBe(false);
    });
  });

  describe('closeDropdown', () => {
    it('should close the dropdown', () => {
      component.dropdownOpen = true;
      component.closeDropdown();
      expect(component.dropdownOpen).toBe(false);
    });

    it('should remain closed when already closed', () => {
      component.dropdownOpen = false;
      component.closeDropdown();
      expect(component.dropdownOpen).toBe(false);
    });
  });

  describe('selectType', () => {
    it('should set selected option', () => {
      const areaOption = component.typeOptions[1];
      component.selectType(areaOption);
      expect(component.selectedOption).toBe(areaOption);
    });

    it('should close dropdown after selection', () => {
      component.dropdownOpen = true;
      component.selectType(component.typeOptions[2]);
      expect(component.dropdownOpen).toBe(false);
    });
  });

  describe('onCancel', () => {
    it('should emit cancelled event', () => {
      const cancelSpy = jest.spyOn(component.cancelled, 'emit');
      component.onCancel();
      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onConfirm', () => {
    it('should emit confirmed event with name and type when property name is valid', () => {
      const confirmSpy = jest.spyOn(component.confirmed, 'emit');
      component.propertyNameControl.setValue('Wall Height');
      component.selectedOption = component.typeOptions[1]; // area

      component.onConfirm();

      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Wall Height', type: 1 });
    });

    it('should trim the property name on confirm', () => {
      const confirmSpy = jest.spyOn(component.confirmed, 'emit');
      component.propertyNameControl.setValue('  Wall Height  ');
      component.selectedOption = component.typeOptions[0];

      component.onConfirm();

      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Wall Height', type: 0 });
    });

    it('should emit correct type index for each option', () => {
      const confirmSpy = jest.spyOn(component.confirmed, 'emit');
      component.propertyNameControl.setValue('Test');

      component.selectedOption = component.typeOptions[0];
      component.onConfirm();
      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Test', type: 0 });

      component.selectedOption = component.typeOptions[2];
      component.onConfirm();
      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Test', type: 2 });

      component.selectedOption = component.typeOptions[4];
      component.onConfirm();
      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Test', type: 4 });
    });
  });

  describe('template interactions', () => {
    it('should disable confirm button when property name is empty', () => {
      component.propertyNameControl.setValue('');
      fixture.detectChanges();

      const confirmBtn = fixture.debugElement.query(By.css('.confirm-btn'));
      expect(confirmBtn.nativeElement.disabled).toBe(true);
    });

    it('should enable confirm button when property name is valid', () => {
      component.propertyNameControl.setValue('Test');
      fixture.detectChanges();

      const confirmBtn = fixture.debugElement.query(By.css('.confirm-btn'));
      expect(confirmBtn.nativeElement.disabled).toBe(false);
    });

    it('should call onCancel when cancel button is clicked', () => {
      const cancelSpy = jest.spyOn(component, 'onCancel');
      const cancelBtn = fixture.debugElement.query(By.css('.cancel-btn'));
      cancelBtn.nativeElement.click();
      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should toggle dropdown when trigger button is clicked', () => {
      const triggerBtn = fixture.debugElement.query(By.css('.type-dropdown-trigger'));
      triggerBtn.nativeElement.click();
      fixture.detectChanges();
      expect(component.dropdownOpen).toBe(true);

      triggerBtn.nativeElement.click();
      fixture.detectChanges();
      expect(component.dropdownOpen).toBe(false);
    });

    it('should show dropdown panel when dropdown is open', () => {
      component.dropdownOpen = true;
      fixture.detectChanges();

      const panel = fixture.debugElement.query(By.css('.type-dropdown-panel'));
      expect(panel).toBeTruthy();
    });

    it('should not show dropdown panel when dropdown is closed', () => {
      component.dropdownOpen = false;
      fixture.detectChanges();

      const panel = fixture.debugElement.query(By.css('.type-dropdown-panel'));
      expect(panel).toBeFalsy();
    });

    it('should render all type options in dropdown panel', () => {
      component.dropdownOpen = true;
      fixture.detectChanges();

      const items = fixture.debugElement.queryAll(By.css('.type-dropdown-item'));
      expect(items.length).toBe(5);
    });

    it('should mark selected option with selected class', () => {
      component.dropdownOpen = true;
      component.selectedOption = component.typeOptions[2];
      fixture.detectChanges();

      const items = fixture.debugElement.queryAll(By.css('.type-dropdown-item'));
      expect(items[2].classes['selected']).toBe(true);
      expect(items[0].classes['selected']).toBeFalsy();
    });

    it('should show summation icon for non-descriptive options', () => {
      component.dropdownOpen = true;
      fixture.detectChanges();

      const items = fixture.debugElement.queryAll(By.css('.type-dropdown-item'));
      const firstItemIcon = items[0].query(By.css('.summation-icon'));
      const secondItemIcon = items[1].query(By.css('.summation-icon'));

      expect(firstItemIcon).toBeFalsy();
      expect(secondItemIcon).toBeTruthy();
    });

    it('should close dropdown when clicking on component container', () => {
      component.dropdownOpen = true;
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css('.add-custom-property-inline'));
      container.nativeElement.click();
      expect(component.dropdownOpen).toBe(false);
    });

    it('should not close dropdown when clicking inside dropdown wrapper', () => {
      component.dropdownOpen = true;
      fixture.detectChanges();

      const wrapper = fixture.debugElement.query(By.css('.type-dropdown-wrapper'));
      wrapper.nativeElement.click();
      expect(component.dropdownOpen).toBe(true);
    });
  });
});
