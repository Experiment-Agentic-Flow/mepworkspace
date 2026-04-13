import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ElementSuggestionOverlayComponent } from './element-suggestion-overlay.component';

describe('ElementSuggestionOverlayComponent', () => {
  let component: ElementSuggestionOverlayComponent;
  let fixture: ComponentFixture<ElementSuggestionOverlayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ElementSuggestionOverlayComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ElementSuggestionOverlayComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not be visible when selectedCount is 0', () => {
    fixture.detectChanges();
    expect(component.visible()).toBe(false);
  });

  it('should be visible when selectedCount is greater than 0', () => {
    fixture.componentRef.setInput('selectedCount', 3);
    fixture.detectChanges();
    expect(component.visible()).toBe(true);
  });

  it('should display singular label for 1 element', () => {
    fixture.componentRef.setInput('selectedCount', 1);
    fixture.detectChanges();
    expect(component.selectionLabel()).toBe('1 element selected');
  });

  it('should display plural label for multiple elements', () => {
    fixture.componentRef.setInput('selectedCount', 5);
    fixture.detectChanges();
    expect(component.selectionLabel()).toBe('5 elements selected');
  });

  describe('desktop mode (isMobileViewport = false)', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('selectedCount', 2);
      fixture.componentRef.setInput('isMobileViewport', false);
      fixture.detectChanges();
    });

    it('should render keyboard shortcut hints', () => {
      const el: HTMLElement = fixture.nativeElement;
      const groups = el.querySelectorAll('.shortcuts-section .kbd-group');
      expect(groups.length).toBe(3);
      // First row: Tab
      const firstKbds = groups[0].querySelectorAll('kbd');
      expect(firstKbds.length).toBe(1);
      expect(firstKbds[0].textContent).toBe('Tab');
      // Second row: Shift + Tab
      const secondKbds = groups[1].querySelectorAll('kbd');
      expect(secondKbds.length).toBe(2);
      expect(secondKbds[0].textContent).toBe('Shift');
      expect(secondKbds[1].textContent).toBe('Tab');
      // Third row: Shift + Click
      const thirdKbds = groups[2].querySelectorAll('kbd');
      expect(thirdKbds.length).toBe(2);
      expect(thirdKbds[0].textContent).toBe('Shift');
      expect(thirdKbds[1].textContent).toBe('Click');
    });

    it('should not render touch action buttons', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.touch-actions')).toBeNull();
    });

    it('should show shift+click hint in path mode header (desktop)', () => {
      fixture.componentRef.setInput('pathSelectionMode', true);
      fixture.detectChanges();
      const hint = fixture.nativeElement.querySelector('.header-path-hint');
      expect(hint).toBeTruthy();
      expect(hint.querySelector('kbd')?.textContent).toBe('Shift');
      expect(hint.textContent).toContain('Click end element');
    });
  });

  describe('mobile mode (isMobileViewport = true)', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('selectedCount', 2);
      fixture.componentRef.setInput('isMobileViewport', true);
      // Touch actions vs keyboard shortcuts follow isCompact (see viewer-3d: isOverlayCompact is true on mobile)
      fixture.componentRef.setInput('isCompact', true);
      fixture.detectChanges();
    });

    it('should render touch action buttons', () => {
      const el: HTMLElement = fixture.nativeElement;
      const touchBtns = el.querySelectorAll('.touch-action-btn');
      expect(touchBtns.length).toBe(3);
    });

    it('should not render keyboard shortcut hints', () => {
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.shortcuts-section')).toBeNull();
    });

    it('should emit growBackward when backward button is tapped', () => {
      jest.spyOn(component.growBackward, 'emit');
      const btns = fixture.nativeElement.querySelectorAll('.touch-action-btn');
      btns[0].click();
      expect(component.growBackward.emit).toHaveBeenCalled();
    });

    it('should emit growForward when forward button is tapped', () => {
      jest.spyOn(component.growForward, 'emit');
      const btns = fixture.nativeElement.querySelectorAll('.touch-action-btn');
      btns[1].click();
      expect(component.growForward.emit).toHaveBeenCalled();
    });

    it('should emit pathToggle when path button is tapped', () => {
      jest.spyOn(component.pathToggle, 'emit');
      const btns = fixture.nativeElement.querySelectorAll('.touch-action-btn');
      btns[2].click();
      expect(component.pathToggle.emit).toHaveBeenCalled();
    });

    it('should show cancel button during path selection mode', () => {
      fixture.componentRef.setInput('pathSelectionMode', true);
      fixture.detectChanges();
      const cancelBtn = fixture.nativeElement.querySelector('.touch-action-cancel');
      expect(cancelBtn).toBeTruthy();
    });

    it('should emit cancelPath when cancel button is tapped', () => {
      fixture.componentRef.setInput('pathSelectionMode', true);
      fixture.detectChanges();
      jest.spyOn(component.cancelPath, 'emit');
      const cancelBtn: HTMLElement = fixture.nativeElement.querySelector('.touch-action-cancel');
      cancelBtn.click();
      expect(component.cancelPath.emit).toHaveBeenCalled();
    });

    it('should show Esc kbd and tap hint in path mode header (mobile)', () => {
      fixture.componentRef.setInput('pathSelectionMode', true);
      fixture.detectChanges();
      const hint = fixture.nativeElement.querySelector('.header-path-hint');
      expect(hint).toBeTruthy();
      expect(hint.querySelector('kbd')).toBeTruthy();
      expect(hint.textContent).toContain('Tap end element');
      expect(hint.textContent).toContain('Esc');
    });

    it('should add mobile class to overlay', () => {
      const overlay = fixture.nativeElement.querySelector('.suggestion-overlay');
      expect(overlay.classList.contains('mobile')).toBe(true);
    });
  });

  describe('collapsed state', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('selectedCount', 2);
      fixture.detectChanges();
    });

    it('should toggle collapsed state', () => {
      expect(component.collapsed()).toBe(false);
      component.toggleCollapsed();
      expect(component.collapsed()).toBe(true);
      component.toggleCollapsed();
      expect(component.collapsed()).toBe(false);
    });

    it('should not render body when collapsed', () => {
      component.toggleCollapsed();
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.overlay-body')).toBeNull();
    });
  });
});
