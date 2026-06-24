import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModeSettingsDropdownComponent } from './mode-settings-dropdown.component';
import { ModeSettingsOverride, ViewerStateConfig } from '@hcworkspace/fabui-design/shared/data-access';

// jsdom does not define PointerEvent; alias MouseEvent so addEventListener('pointerdown') works.
if (typeof globalThis.PointerEvent === 'undefined') {
  (globalThis as Record<string, unknown>).PointerEvent = MouseEvent;
}

describe('ModeSettingsDropdownComponent', () => {
  let component: ModeSettingsDropdownComponent;
  let fixture: ComponentFixture<ModeSettingsDropdownComponent>;
  let outsideEl: HTMLDivElement;

  const defaultOverride: ModeSettingsOverride = {
    colorize: true,
    showTags: true,
    selectionMode: 'assembly',
  };

  const defaultStateConfig: ViewerStateConfig = {
    colorByMode: 'assemblies',
    selectionMode: 'assembly',
    silentFilter: false,
    transparencyRule: false,
    showTags: 'assembly',
    autoZoom: false,
  };

  /** Build a minimal event-like object that the handler accepts. */
  function fakePointerEvent(target: Node, trusted = true): Partial<Event> {
    const path = [];
    let node: Node | null = target;
    while (node) {
      path.push(node);
      node = node.parentNode;
    }
    return { isTrusted: trusted, composedPath: () => path } as Partial<Event>;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModeSettingsDropdownComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModeSettingsDropdownComponent);
    component = fixture.componentInstance;

    outsideEl = document.createElement('div');
    document.body.appendChild(outsideEl);

    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('currentOverride', defaultOverride);
    fixture.componentRef.setInput('stateDefaults', defaultStateConfig);
    fixture.detectChanges();
  });

  afterEach(() => {
    outsideEl.remove();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit negated colorize when toggled (true -> false)', () => {
    const spy = jest.spyOn(component.overrideChanged, 'emit');
    component.onColorizeToggle();
    expect(spy).toHaveBeenCalledWith({ ...defaultOverride, colorize: false });
  });

  it('should emit negated colorize when toggled (false -> true)', () => {
    fixture.componentRef.setInput('currentOverride', { ...defaultOverride, colorize: false });
    fixture.detectChanges();
    const spy = jest.spyOn(component.overrideChanged, 'emit');
    component.onColorizeToggle();
    expect(spy).toHaveBeenCalledWith({ ...defaultOverride, colorize: true });
  });

  it('should emit negated showTags when toggled (true -> false)', () => {
    const spy = jest.spyOn(component.overrideChanged, 'emit');
    component.onTagsToggle();
    expect(spy).toHaveBeenCalledWith({ ...defaultOverride, showTags: false });
  });

  it('should emit negated showTags when toggled (false -> true)', () => {
    fixture.componentRef.setInput('currentOverride', { ...defaultOverride, showTags: false });
    fixture.detectChanges();
    const spy = jest.spyOn(component.overrideChanged, 'emit');
    component.onTagsToggle();
    expect(spy).toHaveBeenCalledWith({ ...defaultOverride, showTags: true });
  });

  it('should emit updated override when selection mode changes', () => {
    const spy = jest.spyOn(component.overrideChanged, 'emit');
    component.onSelectionModeChange('part');
    expect(spy).toHaveBeenCalledWith({ ...defaultOverride, selectionMode: 'part' });
  });

  it('should not emit when selecting the same selection mode', () => {
    const spy = jest.spyOn(component.overrideChanged, 'emit');
    component.onSelectionModeChange('assembly');
    expect(spy).not.toHaveBeenCalled();
  });

  it('should emit closed on escape key', () => {
    const spy = jest.spyOn(component.closed, 'emit');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(spy).toHaveBeenCalled();
  });

  it('should not render dropdown when isOpen is false', () => {
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    const dropdown = fixture.nativeElement.querySelector('.mode-settings-dropdown');
    expect(dropdown).toBeNull();
  });

  it('should render dropdown when isOpen is true', () => {
    const dropdown = fixture.nativeElement.querySelector('.mode-settings-dropdown');
    expect(dropdown).toBeTruthy();
  });

  it('should emit closed when trusted pointerdown outside the component', () => {
    const spy = jest.spyOn(component.closed, 'emit');
    (component as any).onPointerDown(fakePointerEvent(outsideEl, true));
    expect(spy).toHaveBeenCalled();
  });

  it('should not emit closed when trusted pointerdown inside the component', () => {
    const spy = jest.spyOn(component.closed, 'emit');
    (component as any).onPointerDown(fakePointerEvent(fixture.nativeElement, true));
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not emit closed on pointerdown when dropdown is closed', () => {
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    const spy = jest.spyOn(component.closed, 'emit');
    (component as any).onPointerDown(fakePointerEvent(outsideEl, true));
    expect(spy).not.toHaveBeenCalled();
  });

  it('should ignore untrusted (synthetic) pointerdown events', () => {
    const spy = jest.spyOn(component.closed, 'emit');
    (component as any).onPointerDown(fakePointerEvent(outsideEl, false));
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not emit closed on escape when dropdown is closed', () => {
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    const spy = jest.spyOn(component.closed, 'emit');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(spy).not.toHaveBeenCalled();
  });
});
