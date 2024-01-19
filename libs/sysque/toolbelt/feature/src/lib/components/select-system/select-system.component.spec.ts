import { Subscription, of } from 'rxjs';
import { SelectSystemComponent } from './select-system.component';
import { ISelectSystemFacade, SELECT_SYSTEM_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/select-system-facade-interface';
import { TestBed } from '@angular/core/testing';
import { GlobalConstants } from '../../constants/global-constants';
import { NgZone } from '@angular/core';

describe('SelectSystemComponent', () => {
  let component: SelectSystemComponent;
  let facade = {} as ISelectSystemFacade;
  let ngZone: NgZone;
  facade.getSystemState = jest.fn().mockReturnValue({ selectedSystem: 'test' });
  facade.selectManageMode = jest.fn().mockReturnValue(of(true));
  facade.selectSystemInfo = jest.fn().mockReturnValue(of([{ name: 'System 1' }, { name: 'System 2' }]));
  facade.updateSystemInfo = jest.fn();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectSystemComponent],
      imports: [],
      providers: [
        { provide: SELECT_SYSTEM_FACADE_TOKEN, useValue: facade }],
    }).compileComponents();

    ngZone = TestBed.inject(NgZone);
    component = new SelectSystemComponent(facade, ngZone);
    component.placeholder = "System";
    component.showClearButton = true;
    component.disabled = false;
    component.key = "name";
    component.selectedSystem = 'test';
    component.isManageModeSubscription = new Subscription();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a value', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(null);
    expect(spy).lastCalledWith(null);
  });

  it('should set systemDef$ observable on init', () => {
    component.ngOnInit();
    expect(facade.selectSystemInfo).toHaveBeenCalled();
    component.systemInfo$.subscribe((systems) => {
      expect(systems.length).toBe(2);
      expect(systems[0].name).toBe('System 1');
      expect(systems[1].name).toBe('System 2');
    });
  });

  it('should set the selected system to empty', () => {
    facade.getSystemState = jest.fn().mockReturnValue({});
    component.ngOnInit();
    expect(facade.getSystemState).toHaveBeenCalled();
    expect(component.selectedSystem).toBe("");
  });

  it('should set default values for component properties', () => {
    component.ngOnInit();
    expect(facade.selectManageMode).toHaveBeenCalled();
    expect(component.disabled).toBe(false);
    expect(component.key).toBe('name');
    expect(component.showClearButton).toBe(true);
    expect(component.placeholder).toBe('System');
    expect(component.width).toBe('490px');
    expect(component.height).toBe('30px');
    expect(component.className).toBe('select-system-box');
  });

  it('should set the width for not manage mode for component properties', () => {
    facade.selectManageMode = jest.fn().mockReturnValue(of(false));
    component.ngOnInit();
    expect(facade.selectManageMode).toHaveBeenCalled();
    expect(component.disabled).toBe(false);
    expect(component.key).toBe('name');
    expect(component.showClearButton).toBe(true);
    expect(component.placeholder).toBe('System');
    expect(component.width).toBe('323px');
    expect(component.height).toBe('30px');
    expect(component.className).toBe('select-system-box');
  });

  it('should emit a value when onValueChanged is called', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged('test');
    expect(spy).toHaveBeenCalledWith('test');
  });

  it('should unsubscribe from isManageMode$ when component is destroyed', () => {
    const spy = jest.spyOn(component.isManageModeSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should handle SYSTEM_STATE storage event', () => {
    const event = {
      key: GlobalConstants.SYSTEM_STATE,
      newValue: JSON.stringify({ selectedSystem: 'newTest' })
    } as StorageEvent;
    component.handleStorageEvent(event);
    expect(component.selectedSystem).toBe('newTest');
  });

  it('should not update selectedSystem if it is the same as the new value', () => {
    const event = {
      key: GlobalConstants.SYSTEM_STATE,
      newValue: JSON.stringify({ selectedSystem: 'test' })
    } as StorageEvent;
    component.handleStorageEvent(event);
    expect(component.selectedSystem).toBe('test');
  });

  it('should handle systemInfo storage event', () => {
    const systemInfo = { name: 'System 1' };
    const event = {
      key: 'systemInfo',
      newValue: JSON.stringify(systemInfo)
    } as StorageEvent;
    component.handleStorageEvent(event);
    component.systemInfo$.subscribe(value => {
      expect(value).toEqual(systemInfo);
    });
  });
});
