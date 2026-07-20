import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { AccordionComponent } from './accordion.component';

describe('AccordionComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [AccordionComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(AccordionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should initialize expanded if no previous state is read from local storage', () => {
    const fixture = TestBed.createComponent(AccordionComponent);
    const component = fixture.componentInstance;

    component.storageKey = undefined;
    const getItemMock = jest.fn().mockName('getItem');
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: getItemMock,
      },
      writable: true,
    });
    fixture.detectChanges();

    expect(getItemMock).not.toHaveBeenCalled();
    expect(component.selectedItems).toEqual([{}]);
  });

  it('should initialize expanded if expanded state is read from local storage', () => {
    const fixture = TestBed.createComponent(AccordionComponent);
    const component = fixture.componentInstance;

    component.storageKey = 'storage-key';
    window.localStorage.getItem = jest
      .fn()
      .mockName('getItem')
      .mockImplementation((arg) => component.storageKey)
      .mockReturnValue('expand');
    fixture.detectChanges();

    expect(window.localStorage.getItem).toHaveBeenCalled();
    expect(component.selectedItems).toEqual([{}]);
  });

  it('should initialize collapsed if collapsed state is read from local storage', () => {
    const fixture = TestBed.createComponent(AccordionComponent);
    const component = fixture.componentInstance;

    component.storageKey = 'storage-key';

    window.localStorage.getItem = jest
      .fn()
      .mockName('getItem')
      .mockImplementation((arg) => component.storageKey)
      .mockReturnValue('collapse');
    fixture.detectChanges();

    expect(window.localStorage.getItem).toHaveBeenCalled();
    expect(component.selectedItems).toEqual([]);
  });

  it('should not store state in local storage when no storage key is set and accordion is opened/closed', () => {
    const fixture = TestBed.createComponent(AccordionComponent);
    const component = fixture.componentInstance;

    component.storageKey = undefined;

    // let mockFunction = jest.fn().mockName('setItem');
    window.localStorage.setItem = jest.fn().mockName('setItem');
    component.onSelectionChanged({ removedItems: [] });
    fixture.detectChanges();

    expect(window.localStorage.setItem).not.toHaveBeenCalled();
  });

  it('should store expanded state in local storage when accordion is closed', () => {
    const fixture = TestBed.createComponent(AccordionComponent);
    const component = fixture.componentInstance;

    component.storageKey = 'storage-key';
    // let mockFunction = jest.fn().mockName('setItem');
    window.localStorage.setItem = jest.fn().mockName('setItem');
    component.onSelectionChanged({ removedItems: [] });
    fixture.detectChanges();

    expect(window.localStorage.setItem).toHaveBeenCalledWith(component.storageKey, 'expand');
  });

  it('should store collapsed state in local storage when accordion is closed', () => {
    const fixture = TestBed.createComponent(AccordionComponent);
    const component = fixture.componentInstance;

    component.storageKey = 'storage-key';
    window.localStorage.setItem = jest.fn().mockName('setItem');

    component.onSelectionChanged({ removedItems: [{}] });
    fixture.detectChanges();

    expect(window.localStorage.setItem).toHaveBeenCalledWith(component.storageKey, 'collapse');
  });
});
