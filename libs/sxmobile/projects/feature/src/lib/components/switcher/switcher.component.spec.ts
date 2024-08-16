import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SwitcherComponent } from './switcher.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('SwitcherComponent', () => {
  let component: SwitcherComponent;
  let fixture: ComponentFixture<SwitcherComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SwitcherComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SwitcherComponent);
    component = fixture.componentInstance;
    component.firstBtn = 'electrical';
    component.secondBtn = 'plumbing';
    component.activeBtn = 'electrical';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize correctly', () => {
    component.ngOnInit();
    expect(component.innerWidth).toBe(window.innerWidth);
    expect(component.fullButtonSize).toBe(component.isFullButtonSize());
  });

  it('should toggle dropdown state', () => {
    expect(component.dropdownOpen).toBe(false);
    component.toggleDropdown();
    expect(component.dropdownOpen).toBe(true);
    component.toggleDropdown();
    expect(component.dropdownOpen).toBe(false);
  });

  it('should emit the correct value when handleValueChanges is called', () => {
    jest.spyOn(component.firstBtnActive, 'emit');
    component.handleValueChanges();
    expect(component.firstBtnActive.emit).toHaveBeenCalledWith(false);
    component.handleValueChanges();
    expect(component.firstBtnActive.emit).toHaveBeenCalledWith(true);
  });

  it('should update fullButtonSize on window resize', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, value: 800 });
    window.dispatchEvent(new Event('resize'));
    component.onResize(new Event('resize'));
    expect(component.fullButtonSize).toBe(true);

    Object.defineProperty(window, 'innerWidth', { writable: true, value: 600 });
    window.dispatchEvent(new Event('resize'));
    component.onResize(new Event('resize'));
    expect(component.fullButtonSize).toBe(false);
  });

  [true, false].forEach(next => {
    it('should update fullButtonSize based on screen size check', () => {
      component.checkForScreenSize = next;

      Object.defineProperty(window, 'innerWidth', { writable: true, value: 800 });

      component.ngOnInit();

      expect(component.isFullButtonSize()).toBe(next);
    });
  });

  [
    {
      activeBtn: 'electrical',
      expected: 'plumbing',
    },
    {
      activeBtn: 'plumbing',
      expected: 'electrical',
    },
  ].forEach(next => {
    it('should set activeBtn correctly and toggle dropdown on handleValueChanges', () => {
      component.toggleDropdown();
      component.activeBtn = next.activeBtn;
      component.handleValueChanges();
      expect(component.activeBtn).toBe(next.expected);
      expect(component.dropdownOpen).toBe(false);
    });
  });
});
