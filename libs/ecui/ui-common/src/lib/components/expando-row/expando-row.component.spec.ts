import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { BsComboBoxComponent } from '../bs-combobox/bs-combobox.component';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';
import { ExpandoRowComponent } from './expando-row.component';

describe(ExpandoRowComponent.name, () => {
  let component: ExpandoRowComponent;
  let fixture: ComponentFixture<ExpandoRowComponent>;

  beforeEach(async() => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [BsComboBoxComponent, TextInputErrorComponent, RouterTestingModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExpandoRowComponent);
    component = fixture.componentInstance;
    component.id = 'bscb';
    component.rowHeight = '10';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('highlightColor', () => {
    it('should return transparent when disabled even if hovering and focusing', () => {
      component.disabled = true;
      component.hovering = true;
      component.focusing = true;
      expect(component.highlightColor).toEqual('transparent');
    });

    it('should return highlight color when focusing and not disabled', () => {
      component.disabled = false;
      component.focusing = true;
      expect(component.highlightColor).toEqual('#E2E2E7');
    });

    it('should return highlight color when hovering and not disabled', () => {
      component.disabled = false;
      component.hovering = true;
      expect(component.highlightColor).toEqual('#E2E2E7');
    });

    it('should return transparent when not disabled and neither hovering nor focusing', () => {
      component.disabled = false;
      component.hovering = false;
      component.focusing = false;
      expect(component.highlightColor).toEqual('transparent');
    });
  });

  describe('checkRowHeightSpecified', () => {
    it('should throw when rowHeight is undefined', () => {
      expect(() => component.checkRowHeightSpecified(undefined)).toThrow("Attribute 'rowHeight' is required");
    });

    it('should not throw when rowHeight is defined', () => {
      expect(() => component.checkRowHeightSpecified('10px')).not.toThrow();
    });
  });

  describe('buttonClicked', () => {
    it('should not toggle isExpanded when disabled', () => {
      component.isExpanded = false;
      component.disabled = true;
      component.buttonClicked();
      expect(component.isExpanded).toBe(false);
    });

    it('should collapse row when expanded and not disabled', () => {
      component.isExpanded = true;
      component.disabled = false;
      component.buttonClicked();
      expect(component.isExpanded).toBe(false);
    });

    it('should expand row when collapsed and not disabled', () => {
      component.isExpanded = false;
      component.disabled = false;
      component.buttonClicked();
      expect(component.isExpanded).toBe(true);
    });
  });

  describe('shouldHideExpandCollapse', () => {
    it('should set maxHeight to auto and return false when scroll height is less than or equal to maxHeight px value', () => {
      component._container = { nativeElement: { children: [{ scrollHeight: 90, children: [] }] } } as any;
      component.maxHeight = '100px';

      const result = component.shouldHideExpandCollapse();

      expect(component.maxHeight).toEqual('auto');
      expect(result).toBe(false); // 90 > 40
    });

    it('should not change maxHeight and return false when scroll height exceeds maxHeight px value', () => {
      component._container = { nativeElement: { children: [{ scrollHeight: 90, children: [] }] } } as any;
      component.maxHeight = '50px';

      const result = component.shouldHideExpandCollapse();

      expect(component.maxHeight).toEqual('50px');
      expect(result).toBe(false); // 90 > 40
    });

    it('should return true and leave maxHeight unchanged when max scroll height is 40 or less', () => {
      component._container = { nativeElement: { children: [{ scrollHeight: 30, children: [] }] } } as any;
      component.maxHeight = 'auto';

      const result = component.shouldHideExpandCollapse();

      expect(result).toBe(true);
      expect(component.maxHeight).toEqual('auto');
    });

    it('should return false when max scroll height exceeds 40', () => {
      component._container = { nativeElement: { children: [{ scrollHeight: 90, children: [] }] } } as any;
      component.maxHeight = '50px';

      const result = component.shouldHideExpandCollapse();

      expect(result).toBe(false);
      expect(component.maxHeight).toEqual('50px');
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
