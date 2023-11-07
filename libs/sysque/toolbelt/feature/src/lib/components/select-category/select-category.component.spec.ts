import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Store, StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { SelectCategoryComponent } from './select-category.component';

describe('SelectSystemComponent', () => {
  let component: SelectCategoryComponent;
  let fixture: ComponentFixture<SelectCategoryComponent>;
  let store: Store;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectCategoryComponent],
      imports: [StoreModule.forRoot({})],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();
    fixture = TestBed.createComponent(SelectCategoryComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(Store);
    component.placeholder= "Categories";
    component.showClearButton = true;
    component.disabled = false;
    component.key = "name";
    jest.spyOn(store, 'select').mockReturnValue(of([]));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a value', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(null);
    expect(spy).lastCalledWith(null);
  });

  it('should set categories$ observable on init', () => {
    jest.spyOn(store, 'select').mockReturnValue(of([]));
    component.ngOnInit();
    component.categories$.subscribe((cat) => {
      expect(cat.length).toBe(0);
    });
  });

  it('should set default values for component properties', () => {
    jest.spyOn(store, 'select').mockReturnValue(of(false));
    component.ngOnInit();
    expect(component.disabled).toBe(false);
    expect(component.key).toBe('name');
    expect(component.showClearButton).toBe(true);
    expect(component.placeholder).toBe('Categories');
    expect(component.width).toBe('305px');
    expect(component.height).toBe('30px');
    expect(component.className).toBe('select-category-box');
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
