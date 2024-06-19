import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddTakeoffQuantityComponent } from './add-takeoff-quantity.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule, DxScrollViewComponent, DxScrollViewModule } from 'devextreme-angular';
import { provideMockStore } from '@ngrx/store/testing';
import { MappingQuantities } from '../../../../assets/default-data/mapping-quantities';
import { MockComponent } from 'ng-mocks';

describe('AddTakeoffQuantityComponent', () => {
  let component: AddTakeoffQuantityComponent;
  let fixture: ComponentFixture<AddTakeoffQuantityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AddTakeoffQuantityComponent,
        MockComponent(DxScrollViewComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxScrollViewModule,
      ],
      providers: [provideMockStore()],
    }).compileComponents();

    fixture = TestBed.createComponent(AddTakeoffQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  function createComponent() {
    fixture = TestBed.createComponent(AddTakeoffQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
    expect(component.quantityFields).toEqual(Object.keys(MappingQuantities).map((key) => MappingQuantities[key]));
    expect(component.dropdownOpen).toBeFalse();
  });
  it('should toggle dropdown', () => {
    createComponent();
    component.toggleDropdown();
    expect(component.dropdownOpen).toBeTrue();
    component.toggleDropdown();
    expect(component.dropdownOpen).toBeFalse();
  });
});
