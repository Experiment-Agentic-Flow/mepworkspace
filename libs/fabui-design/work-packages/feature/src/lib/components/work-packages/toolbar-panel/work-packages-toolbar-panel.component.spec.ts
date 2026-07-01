import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { WorkPackagesToolbarPanelComponent } from './work-packages-toolbar-panel.component';

describe('WorkPackagesToolbarPanelComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkPackagesToolbarPanelComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    localStorage.clear();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      }),
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WorkPackagesToolbarPanelComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should open and close', fakeAsync(() => {
    const fixture = TestBed.createComponent(WorkPackagesToolbarPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.open();
    expect(component.isOpen()).toBe(true);

    component.close();
    tick(250);
    expect(component.isOpen()).toBe(false);
  }));

  it('should switch to create view via openCreate', fakeAsync(() => {
    const fixture = TestBed.createComponent(WorkPackagesToolbarPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.openCreate();
    expect(component.isOpen()).toBe(true);
    expect(component.activeView()).toBe('create');
    expect(component.panelTitle()).toBe('New Work Package');

    component.close();
    tick(250);
  }));

  it('should show Edit Work Package title when createMode is edit', fakeAsync(() => {
    const fixture = TestBed.createComponent(WorkPackagesToolbarPanelComponent);
    fixture.componentRef.setInput('createMode', 'edit');
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.openCreate();
    expect(component.panelTitle()).toBe('Edit Work Package');

    component.close();
    tick(250);
  }));

  it('should include a create toolbar item with add icon', () => {
    const fixture = TestBed.createComponent(WorkPackagesToolbarPanelComponent);
    fixture.detectChanges();

    const items = fixture.componentInstance.toolbarItems();
    const createItem = items.find((i) => i.id === 'create');
    expect(createItem).toBeDefined();
    expect(createItem!.icon).toBe('add');
  });

  it('should emit createRequested when clicking create toolbar item', () => {
    const fixture = TestBed.createComponent(WorkPackagesToolbarPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emitSpy = jest.spyOn(component.createRequested, 'emit');
    const createItem = component.toolbarItems().find((i) => i.id === 'create')!;
    component.onToolbarItemClick(createItem);
    expect(emitSpy).toHaveBeenCalledTimes(1);
    expect(component.isOpen()).toBe(false);
  });

  it('should close edit panel and emit wpCancelled when clicking create toolbar item in edit mode', fakeAsync(() => {
    const fixture = TestBed.createComponent(WorkPackagesToolbarPanelComponent);
    fixture.componentRef.setInput('createMode', 'edit');
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.openCreate();
    expect(component.isOpen()).toBe(true);
    expect(component.activeView()).toBe('create');

    const cancelSpy = jest.spyOn(component.wpCancelled, 'emit');
    const createRequestedSpy = jest.spyOn(component.createRequested, 'emit');
    const createItem = component.toolbarItems().find((i) => i.id === 'create')!;
    component.onToolbarItemClick(createItem);

    tick(250);
    expect(cancelSpy).toHaveBeenCalledTimes(1);
    expect(createRequestedSpy).not.toHaveBeenCalled();
    expect(component.isOpen()).toBe(false);
  }));

  it('should keep current view and emit createRequested from filters when clicking create toolbar item', () => {
    const fixture = TestBed.createComponent(WorkPackagesToolbarPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.openFilters();
    expect(component.activeView()).toBe('filters');

    const emitSpy = jest.spyOn(component.createRequested, 'emit');
    const createItem = component.toolbarItems().find((i) => i.id === 'create')!;
    component.onToolbarItemClick(createItem);
    expect(emitSpy).toHaveBeenCalledTimes(1);
    expect(component.activeView()).toBe('filters');
    expect(component.isOpen()).toBe(true);
  });
});
