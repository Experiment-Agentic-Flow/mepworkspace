import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SwitcherComponent } from './switcher.component';
import { CUSTOM_ELEMENTS_SCHEMA, ElementRef, Renderer2, provideZoneChangeDetection } from '@angular/core';
import { DistributorIndustry } from '@hcworkspace/shared/content/distributor/management/model';

describe('SwitcherComponent', () => {
  let component: SwitcherComponent;
  let fixture: ComponentFixture<SwitcherComponent>;
  let renderer: Renderer2;
  let mockElementRef: ElementRef;

  beforeEach(async () => {
    mockElementRef = new ElementRef(document.createElement('div'));

    await TestBed.configureTestingModule({
      declarations: [SwitcherComponent],
      providers: [Renderer2, { provide: ElementRef, useValue: mockElementRef },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SwitcherComponent);
    renderer = fixture.componentRef.injector.get(Renderer2);
    jest.spyOn(renderer, 'listen').mockImplementation(() => jest.fn());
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

  [true, false].forEach((next) => {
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
  ].forEach((next) => {
    it('should set activeBtn correctly and toggle dropdown on handleValueChanges', () => {
      component.toggleDropdown();
      component.activeBtn = next.activeBtn;
      component.handleValueChanges();
      expect(component.activeBtn).toBe(next.expected);
      expect(component.dropdownOpen).toBe(false);
    });
  });

  describe('SwitcherComponent Image Source Getters', () => {
    it('should return correct firstBtnIcon when dropdown is open', () => {
      component.dropdownOpen = true;
      component.activeBtn = DistributorIndustry.E;
      component.prefix = 'test';
      expect(component.firstBtnIcon).toBe('test-electrical-white switcher-icon');
    });

    it('should return correct firstBtnIcon when dropdown is closed', () => {
      component.dropdownOpen = false;
      component.activeBtn = DistributorIndustry.E;
      component.prefix = 'test';
      expect(component.firstBtnIcon).toBe('test-electrical-black switcher-icon');
    });

    it('should return correct firstBtnIcon without prefix', () => {
      component.dropdownOpen = false;
      component.activeBtn = DistributorIndustry.E;
      component.prefix = '';
      expect(component.firstBtnIcon).toBe('icon-electrical-black switcher-icon');
    });

    it('should return correct secondBtnIcon when activeBtn is firstBtn', () => {
      component.activeBtn = DistributorIndustry.E;
      component.firstBtn = DistributorIndustry.E;
      component.secondBtn = DistributorIndustry.P;
      component.prefix = 'test';
      expect(component.secondBtnIcon).toBe('test-plumbing-black switcher-icon');
    });

    it('should return correct secondBtnIcon when activeBtn is secondBtn', () => {
      component.activeBtn = DistributorIndustry.P;
      component.firstBtn = DistributorIndustry.E;
      component.secondBtn = DistributorIndustry.P;
      component.prefix = 'test';
      expect(component.secondBtnIcon).toBe('test-electrical-black switcher-icon');
    });

    it('should return correct secondBtnIcon without prefix', () => {
      component.activeBtn = DistributorIndustry.P;
      component.firstBtn = DistributorIndustry.E;
      component.secondBtn = DistributorIndustry.P;
      component.prefix = '';
      expect(component.secondBtnIcon).toBe('icon-electrical-black switcher-icon');
    });
  });

  describe('Click outside', () => {
    it('should call onClickOutside when a document click occurs outside the component', () => {
      jest.spyOn(component, 'onClickOutside');
      component.dropdownOpen = true;

      const outsideEvent = new MouseEvent('click', {
        bubbles: true,
      });

      document.dispatchEvent(outsideEvent);
      fixture.detectChanges();

      expect(component.onClickOutside).toHaveBeenCalled();
    });

    it('should close the dropdown when clicking outside', () => {
      component.dropdownOpen = true;

      const outsideEvent = new MouseEvent('click', {
        bubbles: true,
      });

      document.dispatchEvent(outsideEvent);
      fixture.detectChanges();

      expect(component.dropdownOpen).toBe(false);
    });

    it('should not close the dropdown when clicking inside', () => {
      component.dropdownOpen = true;

      const insideEvent = new MouseEvent('click', {
        bubbles: true,
      });

      const nativeElement = fixture.debugElement.nativeElement;
      nativeElement.dispatchEvent(insideEvent);
      fixture.detectChanges();

      expect(component.dropdownOpen).toBe(true);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call documentClickListener when it exists', () => {
      const listenerMock = jest.fn();
      (component as any).documentClickListener = listenerMock;

      component.ngOnDestroy();

      expect(listenerMock).toHaveBeenCalled();
    });

    it('should not throw when documentClickListener is missing', () => {
      (component as any).documentClickListener = undefined;

      expect(() => component.ngOnDestroy()).not.toThrow();
    });
  });
});
