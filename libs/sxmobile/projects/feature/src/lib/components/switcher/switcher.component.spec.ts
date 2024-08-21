import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SwitcherComponent } from './switcher.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DistributorIndustry } from "@hcworkspace/shared/content/distributor/management/model";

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
    component.firstBtn = DistributorIndustry.E;
    component.secondBtn = DistributorIndustry.P;
    component.activeBtn = DistributorIndustry.E;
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
    jest.spyOn(component.changed, 'emit');
    component.handleValueChanges();
    expect(component.changed.emit).toHaveBeenCalledWith(DistributorIndustry.P);
    component.handleValueChanges();
    expect(component.changed.emit).toHaveBeenCalledWith(DistributorIndustry.E);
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
      activeBtn: DistributorIndustry.E,
      expected: DistributorIndustry.P,
    },
    {
      activeBtn: DistributorIndustry.P,
      expected: DistributorIndustry.E,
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

  describe('SwitcherComponent Image Source Getters', () => {
    it('should return correct firstBtnImgSrc when dropdown is open', () => {
      component.dropdownOpen = true;
      component.activeBtn = DistributorIndustry.E;
      component.prefix = 'test';
      expect(component.firstBtnImgSrc).toBe('/assets/images/test-electrical-white.svg');
    });

    it('should return correct firstBtnImgSrc when dropdown is closed', () => {
      component.dropdownOpen = false;
      component.activeBtn = DistributorIndustry.E;
      component.prefix = 'test';
      expect(component.firstBtnImgSrc).toBe('/assets/images/test-electrical-black.svg');
    });

    it('should return correct firstBtnImgSrc without prefix', () => {
      component.dropdownOpen = false;
      component.activeBtn = DistributorIndustry.E;
      component.prefix = '';
      expect(component.firstBtnImgSrc).toBe('/assets/images/electrical-black.svg');
    });

    it('should return correct secondBtnImgSrc when activeBtn is firstBtn', () => {
      component.activeBtn = DistributorIndustry.E;
      component.firstBtn = DistributorIndustry.E;
      component.secondBtn = DistributorIndustry.P;
      component.prefix = 'test';
      expect(component.secondBtnImgSrc).toBe('/assets/images/test-plumbing-black.svg');
    });

    it('should return correct secondBtnImgSrc when activeBtn is secondBtn', () => {
      component.activeBtn = DistributorIndustry.P;
      component.firstBtn = DistributorIndustry.E;
      component.secondBtn = DistributorIndustry.P;
      component.prefix = 'test';
      expect(component.secondBtnImgSrc).toBe('/assets/images/test-electrical-black.svg');
    });

    it('should return correct secondBtnImgSrc without prefix', () => {
      component.activeBtn = DistributorIndustry.P;
      component.firstBtn = DistributorIndustry.E;
      component.secondBtn = DistributorIndustry.P;
      component.prefix = '';
      expect(component.secondBtnImgSrc).toBe('/assets/images/electrical-black.svg');
    });
  });
});
