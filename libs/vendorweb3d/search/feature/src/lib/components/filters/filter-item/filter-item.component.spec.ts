import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterItemComponent } from './filter-item.component';
import { DxSelectBoxModule, DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { manufacturerFilters } from '@hcworkspace/vendorweb3d/search/model';
import { By } from '@angular/platform-browser';
import { MockModule } from 'ng-mocks';

describe('FilterItemComponent', () => {
  let component: FilterItemComponent;
  let fixture: ComponentFixture<FilterItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FilterItemComponent],
      imports: [MockModule(DxSelectBoxModule)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterItemComponent);
    component = fixture.componentInstance;
    component.activeValue = manufacturerFilters[0];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit valueChanged event on value change', () => {
    const event = { value: 1 } as DxSelectBoxTypes.ValueChangedEvent;
    jest.spyOn(component.valueChanged, 'emit');

    component.onValueChanged(event);

    expect(component.currentValue).toBe(1);
    expect(component.valueChanged.emit).toHaveBeenCalledWith(event);
  });

  it('should set isExpanded to true on open', () => {
    component.onOpened();
    expect(component.isExpanded).toBe(true);
  });

  it('should set isExpanded to false on close', () => {
    component.onClosed();
    expect(component.isExpanded).toBe(false);
  });

  it('should render select box with correct filters', () => {
    component.filters = manufacturerFilters;
    fixture.detectChanges();

    const selectBox = fixture.debugElement.query(By.css('dx-select-box'));
    expect(selectBox).toBeTruthy();
  });

  it('should bind activeValue to select box', () => {
    component.activeValue = manufacturerFilters[0];
    fixture.detectChanges();

    const selectBox = fixture.debugElement.query(By.css('dx-select-box')).componentInstance;
    expect(selectBox.value).toBe(1);
  });
});
