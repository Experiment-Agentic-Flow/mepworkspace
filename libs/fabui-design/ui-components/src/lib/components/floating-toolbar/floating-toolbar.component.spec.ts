import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcFloatingToolbarComponent, FloatingToolbarItem } from './floating-toolbar.component';

describe('ModusWcFloatingToolbarComponent', () => {
  let component: ModusWcFloatingToolbarComponent;
  let fixture: ComponentFixture<ModusWcFloatingToolbarComponent>;

  const mockItems: FloatingToolbarItem[] = [
    { id: '1', icon: 'home', label: 'Home' },
    { id: '2', icon: 'settings', label: 'Settings', disabled: true },
    { id: '3', icon: 'search', label: 'Search', active: true },
    { id: '4', icon: 'help', label: 'Help', divider: true },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcFloatingToolbarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcFloatingToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render toolbar items', () => {
    fixture.componentRef.setInput('items', mockItems);
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll('.toolbar-item');
    expect(items.length).toBe(4);
  });

  it('should apply correct position classes', () => {
    fixture.componentRef.setInput('position', 'top-left');
    fixture.detectChanges();

    const toolbar = fixture.nativeElement.querySelector('.floating-toolbar');
    expect(toolbar.classList.contains('position-top-left')).toBeTruthy();
  });

  it('should apply correct orientation classes', () => {
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.detectChanges();

    const toolbar = fixture.nativeElement.querySelector('.floating-toolbar');
    expect(toolbar.classList.contains('orientation-vertical')).toBeTruthy();
  });

  it('should emit itemClick when an item is clicked', () => {
    fixture.componentRef.setInput('items', mockItems);
    fixture.detectChanges();

    const emitSpy = jest.spyOn(component.itemClick, 'emit');
    const firstItem = fixture.nativeElement.querySelector('.toolbar-item');
    firstItem.click();

    expect(emitSpy).toHaveBeenCalledWith(mockItems[0]);
  });

  it('should not emit itemClick for disabled items', () => {
    fixture.componentRef.setInput('items', mockItems);
    fixture.detectChanges();

    const emitSpy = jest.spyOn(component.itemClick, 'emit');
    const disabledItem = fixture.nativeElement.querySelectorAll('.toolbar-item')[1];
    disabledItem.click();

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should apply active class to active items', () => {
    fixture.componentRef.setInput('items', mockItems);
    fixture.detectChanges();

    const activeItem = fixture.nativeElement.querySelectorAll('.toolbar-item')[2];
    expect(activeItem.classList.contains('active')).toBeTruthy();
  });

  it('should render dividers after items with divider flag', () => {
    fixture.componentRef.setInput('items', mockItems);
    fixture.detectChanges();

    const dividers = fixture.nativeElement.querySelectorAll('.toolbar-divider');
    expect(dividers.length).toBe(1);
  });

  it('should apply compact class when compact is true', () => {
    fixture.componentRef.setInput('compact', true);
    fixture.detectChanges();

    const toolbar = fixture.nativeElement.querySelector('.floating-toolbar');
    expect(toolbar.classList.contains('compact')).toBeTruthy();
  });

  it('should show labels when showLabels is true', () => {
    fixture.componentRef.setInput('items', mockItems);
    fixture.componentRef.setInput('showLabels', true);
    fixture.detectChanges();

    const labels = fixture.nativeElement.querySelectorAll('.item-label');
    expect(labels.length).toBe(4);
  });

  it('should apply draggable class when draggable is true', () => {
    fixture.componentRef.setInput('draggable', true);
    fixture.detectChanges();

    const toolbar = fixture.nativeElement.querySelector('.floating-toolbar');
    expect(toolbar.classList.contains('draggable')).toBeTruthy();
  });

  it('should have correct ARIA attributes', () => {
    fixture.componentRef.setInput('items', mockItems);
    fixture.componentRef.setInput('ariaLabel', 'Test toolbar');
    fixture.detectChanges();

    const toolbar = fixture.nativeElement.querySelector('.floating-toolbar');
    expect(toolbar.getAttribute('role')).toBe('toolbar');
    expect(toolbar.getAttribute('aria-label')).toBe('Test toolbar');

    const firstItem = fixture.nativeElement.querySelector('.toolbar-item');
    expect(firstItem.getAttribute('role')).toBe('button');
    expect(firstItem.getAttribute('tabindex')).toBe('0');
  });
});
