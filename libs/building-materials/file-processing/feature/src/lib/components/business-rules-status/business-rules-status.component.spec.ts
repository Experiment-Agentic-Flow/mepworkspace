import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessRulesStatusComponent } from './business-rules-status.component';

describe('BusinessRulesStatusComponent', () => {
  let component: BusinessRulesStatusComponent;
  let fixture: ComponentFixture<BusinessRulesStatusComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [BusinessRulesStatusComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BusinessRulesStatusComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('pendingCount', 0);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('inputs', () => {
    it('should accept pendingCount input', () => {
      fixture.componentRef.setInput('pendingCount', 5);
      fixture.detectChanges();

      expect(component.pendingCount()).toBe(5);
    });

    it('should have default empty pendingFields', () => {
      expect(component.pendingFields()).toEqual([]);
    });

    it('should accept pendingFields input', () => {
      const fields = ['Field1', 'Field2'];
      fixture.componentRef.setInput('pendingFields', fields);
      fixture.detectChanges();

      expect(component.pendingFields()).toEqual(fields);
    });
  });

  describe('isPopupOpen', () => {
    it('should default to false', () => {
      expect(component.isPopupOpen()).toBe(false);
    });
  });

  describe('showPopup()', () => {
    it('should set isPopupOpen to true', () => {
      component.showPopup();

      expect(component.isPopupOpen()).toBe(true);
    });
  });

  describe('hidePopup()', () => {
    it('should set isPopupOpen to false', () => {
      component.showPopup();
      component.hidePopup();

      expect(component.isPopupOpen()).toBe(false);
    });
  });

  describe('template rendering', () => {
    it('should display singular form when pendingCount is 1', () => {
      fixture.componentRef.setInput('pendingCount', 1);
      fixture.detectChanges();

      const text = fixture.nativeElement.textContent;
      expect(text).toContain('1 business rule required');
    });

    it('should display plural form when pendingCount is greater than 1', () => {
      fixture.componentRef.setInput('pendingCount', 3);
      fixture.detectChanges();

      const text = fixture.nativeElement.textContent;
      expect(text).toContain('3 business rules required');
    });

    it('should not display popup by default', () => {
      fixture.componentRef.setInput('pendingFields', ['Field1']);
      fixture.detectChanges();

      const popup = fixture.nativeElement.querySelector('.popup-content');
      expect(popup).toBeNull();
    });

    it('should display popup when isPopupOpen is true', () => {
      fixture.componentRef.setInput('pendingFields', ['Field1']);
      fixture.detectChanges();
      component.showPopup();
      fixture.detectChanges();

      const popup = fixture.nativeElement.querySelector('.popup-content');
      expect(popup).toBeTruthy();
    });

    it('should display pending fields in popup', () => {
      fixture.componentRef.setInput('pendingFields', ['Field1', 'Field2']);
      fixture.detectChanges();
      component.showPopup();
      fixture.detectChanges();

      const text = fixture.nativeElement.textContent;
      expect(text).toContain('Field1');
      expect(text).toContain('Field2');
    });
  });
});
