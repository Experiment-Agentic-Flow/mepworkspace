import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterItemComponent } from './filter-item.component';
import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { FILTER_DATA_ADAPTED_MOCK } from '@hcworkspace/vendorweb3d/search/model';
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
    component.filters = FILTER_DATA_ADAPTED_MOCK[0].data;
    component.activeValue = FILTER_DATA_ADAPTED_MOCK[0].data[0].key;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with the first filter item', () => {
    expect(component.startElement).toEqual(FILTER_DATA_ADAPTED_MOCK[0].data[0]);
    expect(component.currentValue).toEqual(FILTER_DATA_ADAPTED_MOCK[0].data[0]);
  });

  it('should update currentValue and emit valueChanged on value change', () => {
    const newValue = FILTER_DATA_ADAPTED_MOCK[0].data[1].key;
    const event: any = {
      value: newValue,
      previousValue: component.activeValue,
      event: new Event('change'),
    };
    jest.spyOn(component.valueChanged, 'emit');

    component.onValueChanged(event);

    expect(component.currentValue).toEqual(FILTER_DATA_ADAPTED_MOCK[0].data[1]);
    expect(component.valueChanged.emit).toHaveBeenCalledWith(event);
  });

  it('should set isExpanded to true on open', () => {
    component.onOpened();
    expect(component.isExpanded).toBeTruthy();
  });

  it('should set isExpanded to false on close', () => {
    component.onClosed();
    expect(component.isExpanded).toBeFalsy();
  });
});
