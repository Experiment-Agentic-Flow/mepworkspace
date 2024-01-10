import { Subscription, of } from 'rxjs';
import { SelectSystemComponent } from './select-system.component';
import { ISelectSystemFacade, SELECT_SYSTEM_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/select-system-facade-interface';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';

describe('SelectSystemComponent', () => {
  let component: SelectSystemComponent;
  let facade = {} as ISelectSystemFacade;
  facade.getSystemState = jest.fn().mockReturnValue({ selectedSystem: 'test' });
  facade.selectManageMode = jest.fn().mockReturnValue(of(true));
  facade.selectSystemInfo = jest.fn().mockReturnValue(of([{ name: 'System 1' }, { name: 'System 2' }]));
  facade.updateSystemInfo = jest.fn();
  component.isManageMode$ =  facade.selectManageMode();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectSystemComponent],
      imports: [],
      providers: [
        provideMockStore({}),
        { provide: SELECT_SYSTEM_FACADE_TOKEN, useValue: facade }],
    }).compileComponents();


    component = new SelectSystemComponent(facade);
    component.placeholder = "System";
    component.showClearButton = true;
    component.disabled = false;
    component.key = "name";
    component.isManageModeSubscription = new Subscription();
  });

  it('should subscribe to isManageMode$ observable', () => {
    const spy = jest.spyOn(component.isManageMode$, 'subscribe');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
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
});
