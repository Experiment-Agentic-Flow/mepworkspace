import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MappingStepStatus } from '@hcworkspace/building-materials/file-processing/model';
import {
  MappingStatusButtonsComponent,
  MappingStatusCounts,
  UnmappedRequiredField,
} from './mapping-status-buttons.component';

describe('MappingStatusButtonsComponent', () => {
  let component: MappingStatusButtonsComponent;
  let fixture: ComponentFixture<MappingStatusButtonsComponent>;

  const defaultStatusCounts: MappingStatusCounts = {
    mapped: 10,
    unmapped: 5,
    ignored: 3,
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [MappingStatusButtonsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MappingStatusButtonsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('statusCounts', defaultStatusCounts);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('inputs', () => {
    it('should accept statusCounts input', () => {
      expect(component.statusCounts()).toEqual(defaultStatusCounts);
    });

    it('should have default empty unmappedRequiredFields', () => {
      expect(component.unmappedRequiredFields()).toEqual([]);
    });

    it('should have default isMappedFilterActive as false', () => {
      expect(component.isMappedFilterActive()).toBe(false);
    });

    it('should have default isUnmappedFilterActive as false', () => {
      expect(component.isUnmappedFilterActive()).toBe(false);
    });

    it('should have default isIgnoredFilterActive as false', () => {
      expect(component.isIgnoredFilterActive()).toBe(false);
    });

    it('should accept unmappedRequiredFields input', () => {
      const fields: UnmappedRequiredField[] = [{ name: 'Field1' }, { name: 'Field2' }];
      fixture.componentRef.setInput('unmappedRequiredFields', fields);
      fixture.detectChanges();

      expect(component.unmappedRequiredFields()).toEqual(fields);
    });

    it('should accept isMappedFilterActive input', () => {
      fixture.componentRef.setInput('isMappedFilterActive', true);
      fixture.detectChanges();

      expect(component.isMappedFilterActive()).toBe(true);
    });

    it('should accept isUnmappedFilterActive input', () => {
      fixture.componentRef.setInput('isUnmappedFilterActive', true);
      fixture.detectChanges();

      expect(component.isUnmappedFilterActive()).toBe(true);
    });

    it('should accept isIgnoredFilterActive input', () => {
      fixture.componentRef.setInput('isIgnoredFilterActive', true);
      fixture.detectChanges();

      expect(component.isIgnoredFilterActive()).toBe(true);
    });
  });

  describe('unmappedRequiredCount computed', () => {
    it('should return 0 when unmappedRequiredFields is empty', () => {
      expect(component.unmappedRequiredCount()).toBe(0);
    });

    it('should return the count of unmapped required fields', () => {
      const fields: UnmappedRequiredField[] = [{ name: 'Field1' }, { name: 'Field2' }, { name: 'Field3' }];
      fixture.componentRef.setInput('unmappedRequiredFields', fields);
      fixture.detectChanges();

      expect(component.unmappedRequiredCount()).toBe(3);
    });
  });

  describe('isRequiredFieldsPopupOpen', () => {
    it('should default to false', () => {
      expect(component.isRequiredFieldsPopupOpen()).toBe(false);
    });
  });

  describe('onFilterClick()', () => {
    it('should emit filterClick with Mapped status', () => {
      const emitSpy = jest.fn();
      component.filterClick.subscribe(emitSpy);

      component.onFilterClick(MappingStepStatus.Mapped);

      expect(emitSpy).toHaveBeenCalledWith(MappingStepStatus.Mapped);
    });

    it('should emit filterClick with Unmapped status', () => {
      const emitSpy = jest.fn();
      component.filterClick.subscribe(emitSpy);

      component.onFilterClick(MappingStepStatus.Unmapped);

      expect(emitSpy).toHaveBeenCalledWith(MappingStepStatus.Unmapped);
    });

    it('should emit filterClick with Ignored status', () => {
      const emitSpy = jest.fn();
      component.filterClick.subscribe(emitSpy);

      component.onFilterClick(MappingStepStatus.Ignored);

      expect(emitSpy).toHaveBeenCalledWith(MappingStepStatus.Ignored);
    });
  });

  describe('showRequiredFieldsPopup()', () => {
    it('should set isRequiredFieldsPopupOpen to true', () => {
      component.showRequiredFieldsPopup();

      expect(component.isRequiredFieldsPopupOpen()).toBe(true);
    });
  });

  describe('hideRequiredFieldsPopup()', () => {
    it('should set isRequiredFieldsPopupOpen to false', () => {
      component.showRequiredFieldsPopup();
      component.hideRequiredFieldsPopup();

      expect(component.isRequiredFieldsPopupOpen()).toBe(false);
    });
  });

  describe('MappingStepStatus enum', () => {
    it('should expose MappingStepStatus for template use', () => {
      expect(component.MappingStepStatus).toBe(MappingStepStatus);
    });
  });

  describe('template rendering', () => {
    it('should display mapped count', () => {
      const text = fixture.nativeElement.textContent;
      expect(text).toContain('10');
    });

    it('should display unmapped count', () => {
      const text = fixture.nativeElement.textContent;
      expect(text).toContain('5');
    });

    it('should display ignored count', () => {
      const text = fixture.nativeElement.textContent;
      expect(text).toContain('3');
    });

    it('should add active class to mapped button when isMappedFilterActive is true', () => {
      fixture.componentRef.setInput('isMappedFilterActive', true);
      fixture.detectChanges();

      const mappedBtn = fixture.nativeElement.querySelector('.status-success');
      expect(mappedBtn.classList.contains('active')).toBe(true);
    });

    it('should add active class to unmapped button when isUnmappedFilterActive is true', () => {
      fixture.componentRef.setInput('isUnmappedFilterActive', true);
      fixture.detectChanges();

      const unmappedBtn = fixture.nativeElement.querySelector('.status-danger');
      expect(unmappedBtn.classList.contains('active')).toBe(true);
    });

    it('should add active class to ignored button when isIgnoredFilterActive is true', () => {
      fixture.componentRef.setInput('isIgnoredFilterActive', true);
      fixture.detectChanges();

      const ignoredBtn = fixture.nativeElement.querySelector('.status-ignored');
      expect(ignoredBtn.classList.contains('active')).toBe(true);
    });

    it('should not display required fields warning when unmappedRequiredCount is 0', () => {
      const warningBtn = fixture.nativeElement.querySelector('.status-warning');
      expect(warningBtn).toBeNull();
    });

    it('should display required fields warning when unmappedRequiredCount > 0', () => {
      const fields: UnmappedRequiredField[] = [{ name: 'Field1' }];
      fixture.componentRef.setInput('unmappedRequiredFields', fields);
      fixture.detectChanges();

      const warningBtn = fixture.nativeElement.querySelector('.status-warning');
      expect(warningBtn).toBeTruthy();
    });

    it('should display singular "field" when unmappedRequiredCount is 1', () => {
      const fields: UnmappedRequiredField[] = [{ name: 'Field1' }];
      fixture.componentRef.setInput('unmappedRequiredFields', fields);
      fixture.detectChanges();

      const text = fixture.nativeElement.textContent;
      expect(text).toContain('1 required field unmapped');
    });

    it('should display plural "fields" when unmappedRequiredCount is greater than 1', () => {
      const fields: UnmappedRequiredField[] = [{ name: 'Field1' }, { name: 'Field2' }];
      fixture.componentRef.setInput('unmappedRequiredFields', fields);
      fixture.detectChanges();

      const text = fixture.nativeElement.textContent;
      expect(text).toContain('2 required fields unmapped');
    });

    it('should not display popup by default when required fields exist', () => {
      const fields: UnmappedRequiredField[] = [{ name: 'Field1' }];
      fixture.componentRef.setInput('unmappedRequiredFields', fields);
      fixture.detectChanges();

      const popup = fixture.nativeElement.querySelector('.popup-content');
      expect(popup).toBeNull();
    });

    it('should display popup when isRequiredFieldsPopupOpen is true', () => {
      const fields: UnmappedRequiredField[] = [{ name: 'Field1' }];
      fixture.componentRef.setInput('unmappedRequiredFields', fields);
      fixture.detectChanges();
      component.showRequiredFieldsPopup();
      fixture.detectChanges();

      const popup = fixture.nativeElement.querySelector('.popup-content');
      expect(popup).toBeTruthy();
    });

    it('should display required field names in popup', () => {
      const fields: UnmappedRequiredField[] = [{ name: 'RequiredField1' }, { name: 'RequiredField2' }];
      fixture.componentRef.setInput('unmappedRequiredFields', fields);
      fixture.detectChanges();
      component.showRequiredFieldsPopup();
      fixture.detectChanges();

      const text = fixture.nativeElement.textContent;
      expect(text).toContain('RequiredField1');
      expect(text).toContain('RequiredField2');
    });

    it('should emit filterClick when mapped button is clicked', () => {
      const emitSpy = jest.fn();
      component.filterClick.subscribe(emitSpy);

      const mappedBtn = fixture.nativeElement.querySelector('.status-success');
      mappedBtn.click();

      expect(emitSpy).toHaveBeenCalledWith(MappingStepStatus.Mapped);
    });

    it('should emit filterClick when unmapped button is clicked', () => {
      const emitSpy = jest.fn();
      component.filterClick.subscribe(emitSpy);

      const unmappedBtn = fixture.nativeElement.querySelector('.status-danger');
      unmappedBtn.click();

      expect(emitSpy).toHaveBeenCalledWith(MappingStepStatus.Unmapped);
    });

    it('should emit filterClick when ignored button is clicked', () => {
      const emitSpy = jest.fn();
      component.filterClick.subscribe(emitSpy);

      const ignoredBtn = fixture.nativeElement.querySelector('.status-ignored');
      ignoredBtn.click();

      expect(emitSpy).toHaveBeenCalledWith(MappingStepStatus.Ignored);
    });
  });
});
