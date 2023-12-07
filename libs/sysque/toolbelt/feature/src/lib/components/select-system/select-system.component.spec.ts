import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NgZone } from '@angular/core';
import { Store, StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { SelectSystemComponent } from './select-system.component';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';

describe('SelectSystemComponent', () => {
  let component: SelectSystemComponent;
  let fixture: ComponentFixture<SelectSystemComponent>;
  let store: Store;
  const localStorageService = <LocalStorageService>{};
  localStorageService.getStorage = jest.fn().mockReturnValue({ selectedSystem: 'test' });
  localStorageService.updateStorage = jest.fn();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectSystemComponent],
      imports: [StoreModule.forRoot({})],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [       
         { provide: LocalStorageService, useValue: localStorageService},
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(SelectSystemComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(Store);
    component.placeholder= "System";
    component.showClearButton = true;
    component.disabled = false;
    component.key = "name";
    jest.spyOn(store, 'select').mockReturnValue(of([]));
    fixture.detectChanges();
  });

  it('should create', () => {
    const ngZone = TestBed.inject(NgZone);
    expect(component).toBeTruthy();
  });

  it('should emit a value', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(null);
    expect(spy).lastCalledWith(null);
  });

  it('should set systemDef$ observable on init', () => {
    jest.spyOn(store, 'select').mockReturnValue(of([{ name: 'System 1' }, { name: 'System 2' }]));
    component.ngOnInit();
    component.systemInfo$.subscribe((systems) => {
      expect(systems.length).toBe(2);
      expect(systems[0].name).toBe('System 1');
      expect(systems[1].name).toBe('System 2');
    });
  });

  it('should set default values for component properties', () => {
    jest.spyOn(store, 'select').mockReturnValue(of(false));
    component.ngOnInit();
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

});
