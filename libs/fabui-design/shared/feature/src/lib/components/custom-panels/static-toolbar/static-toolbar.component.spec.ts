import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcStaticToolbarComponent } from './static-toolbar.component';
import { FloatingToolbarItem } from '../component-interfaces';

describe('ModusWcStaticToolbarComponent', () => {
  let component: ModusWcStaticToolbarComponent;
  let fixture: ComponentFixture<ModusWcStaticToolbarComponent>;

  const mockItems: FloatingToolbarItem[] = [
    { id: 'home', icon: 'home', label: 'Home', tooltip: 'Go to home' },
    { id: 'layers', icon: 'layers', label: 'Layers', tooltip: 'Toggle layers', active: true },
    { id: 'settings', icon: 'settings', label: 'Settings', tooltip: 'Settings', divider: true },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcStaticToolbarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcStaticToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should resolve orientation to vertical for left dock position', () => {
    fixture.componentRef.setInput('dockPosition', 'left');
    fixture.detectChanges();
    expect(component.resolvedOrientation()).toBe('vertical');
  });

  it('should resolve orientation to vertical for right dock position', () => {
    fixture.componentRef.setInput('dockPosition', 'right');
    fixture.detectChanges();
    expect(component.resolvedOrientation()).toBe('vertical');
  });

  it('should resolve orientation to horizontal for top dock position', () => {
    fixture.componentRef.setInput('dockPosition', 'top');
    fixture.detectChanges();
    expect(component.resolvedOrientation()).toBe('horizontal');
  });

  it('should resolve orientation to horizontal for bottom dock position', () => {
    fixture.componentRef.setInput('dockPosition', 'bottom');
    fixture.detectChanges();
    expect(component.resolvedOrientation()).toBe('horizontal');
  });

  it('should compute correct toolbar classes', () => {
    fixture.componentRef.setInput('dockPosition', 'left');
    fixture.componentRef.setInput('variant', 'light-gray');
    fixture.componentRef.setInput('compact', true);
    fixture.detectChanges();

    const classes = component.toolbarClasses();
    expect(classes).toContain('static-toolbar');
    expect(classes).toContain('dock-left');
    expect(classes).toContain('orientation-vertical');
    expect(classes).toContain('variant-light-gray');
    expect(classes).toContain('compact');
  });

  it('should emit itemClick when a non-disabled item is clicked', () => {
    const spy = jest.spyOn(component.itemClick, 'emit');
    const item: FloatingToolbarItem = { id: 'home', icon: 'home', label: 'Home' };

    component.onItemClick(item);

    expect(spy).toHaveBeenCalledWith(item);
  });

  it('should not emit itemClick when a disabled item is clicked', () => {
    const spy = jest.spyOn(component.itemClick, 'emit');
    const item: FloatingToolbarItem = { id: 'home', icon: 'home', label: 'Home', disabled: true };

    component.onItemClick(item);

    expect(spy).not.toHaveBeenCalled();
  });

  it('should return correct item classes for an active item', () => {
    const item: FloatingToolbarItem = { id: 'layers', icon: 'layers', label: 'Layers', active: true };
    const classes = component.getItemClasses(item);
    expect(classes).toContain('toolbar-item');
    expect(classes).toContain('active');
  });

  it('should return correct item classes for a disabled item', () => {
    const item: FloatingToolbarItem = { id: 'test', icon: 'test', label: 'Test', disabled: true };
    const classes = component.getItemClasses(item);
    expect(classes).toContain('disabled');
  });

  it('should handle keyboard Enter to trigger item click', () => {
    const spy = jest.spyOn(component.itemClick, 'emit');
    const item: FloatingToolbarItem = { id: 'home', icon: 'home', label: 'Home' };
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    jest.spyOn(event, 'preventDefault');

    component.onKeyDown(event, item);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(item);
  });

  it('should handle keyboard Space to trigger item click', () => {
    const spy = jest.spyOn(component.itemClick, 'emit');
    const item: FloatingToolbarItem = { id: 'home', icon: 'home', label: 'Home' };
    const event = new KeyboardEvent('keydown', { key: ' ' });
    jest.spyOn(event, 'preventDefault');

    component.onKeyDown(event, item);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(item);
  });
});
