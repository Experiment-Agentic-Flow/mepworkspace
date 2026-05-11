import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModeSettingsDropdownComponent } from './mode-settings-dropdown.component';
import { ModeSettingsOverride, ViewerStateConfig } from '@hcworkspace/fabui-design/shared/data-access';

describe('ModeSettingsDropdownComponent', () => {
  let component: ModeSettingsDropdownComponent;
  let fixture: ComponentFixture<ModeSettingsDropdownComponent>;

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

  beforeEach(async () => {
    jest.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [ModeSettingsDropdownComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModeSettingsDropdownComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('currentOverride', defaultOverride);
    fixture.componentRef.setInput('stateDefaults', defaultStateConfig);
    fixture.detectChanges();
    jest.runAllTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit negated colorize when toggled (true → false)', () => {
    const spy = jest.spyOn(component.overrideChanged, 'emit');
    component.onColorizeToggle();
    expect(spy).toHaveBeenCalledWith({ ...defaultOverride, colorize: false });
  });

  it('should emit negated colorize when toggled (false → true)', () => {
    fixture.componentRef.setInput('currentOverride', { ...defaultOverride, colorize: false });
    fixture.detectChanges();
    const spy = jest.spyOn(component.overrideChanged, 'emit');
    component.onColorizeToggle();
    expect(spy).toHaveBeenCalledWith({ ...defaultOverride, colorize: true });
  });

  it('should emit negated showTags when toggled (true → false)', () => {
    const spy = jest.spyOn(component.overrideChanged, 'emit');
    component.onTagsToggle();
    expect(spy).toHaveBeenCalledWith({ ...defaultOverride, showTags: false });
  });

  it('should emit negated showTags when toggled (false → true)', () => {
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
    component.onEscapeKey();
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

  it('should emit closed when clicking outside the component', () => {
    const spy = jest.spyOn(component.closed, 'emit');
    const outsideEvent = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(outsideEvent, 'target', { value: document.body });
    component.onDocumentClick(outsideEvent);
    expect(spy).toHaveBeenCalled();
  });

  it('should not emit closed when clicking inside the component', () => {
    const spy = jest.spyOn(component.closed, 'emit');
    const insideEvent = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(insideEvent, 'target', { value: fixture.nativeElement });
    component.onDocumentClick(insideEvent);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not emit closed on document click when dropdown is closed', () => {
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    const spy = jest.spyOn(component.closed, 'emit');
    const event = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(event, 'target', { value: document.body });
    component.onDocumentClick(event);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not emit closed on the same click that opened the dropdown', () => {
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    jest.runAllTimers();

    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();
    // Do NOT flush timers — simulates the same event-loop turn as the opening click

    const spy = jest.spyOn(component.closed, 'emit');
    const event = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(event, 'target', { value: document.body });
    component.onDocumentClick(event);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not emit closed on escape when dropdown is closed', () => {
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    const spy = jest.spyOn(component.closed, 'emit');
    component.onEscapeKey();
    expect(spy).not.toHaveBeenCalled();
  });
});
