import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SelectorFilterComponent } from './selector-filter.component';

jest.mock('../../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('SelectorFilterComponent', () => {
  let component: SelectorFilterComponent<string>;
  let fixture: ComponentFixture<SelectorFilterComponent<string>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectorFilterComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SelectorFilterComponent<string>);
    component = fixture.componentInstance;
    component.filterId = "xyz",
      component.filterOptions = {
        options: [
          { displayValue: "display 1st option", isSelected: false, value: "1st option", count: 1 },
          { displayValue: "display 2nd option", isSelected: false, value: "2nd option", count: 2 }
        ]
      };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should showSelectorFilter', () => {
    expect(component.showSelectorFilter()).toBe(true);
  });

  it('should onUpdateFilterOption', () => {
    let opt = {
      isSelected: false,
      value: "1st option",
      displayValue: "1st option",
      count: 1
    }
    let isSelected = true;
    component.onUpdateFilterOption(opt, isSelected);

    expect(component.filterOptions.options.length).toBe(2);

    expect(component.filterOptions.options[0].displayValue).toBe("display 1st option");
    expect(component.filterOptions.options[0].isSelected).toBe(isSelected);
    expect(component.filterOptions.options[0].value).toBe("1st option");

    expect(component.filterOptions.options[1].displayValue).toBe("display 2nd option");
    expect(component.filterOptions.options[1].isSelected).toBe(false);
    expect(component.filterOptions.options[1].value).toBe("2nd option");
  });

  it('should update headerText correctly based on selected options', () => {
    component.header = 'Test Header';

    // No options selected initially
    component.filterOptions.options[0].isSelected = false;
    component.filterOptions.options[1].isSelected = false;
    expect(component.headerText()).toEqual('Test Header');

    // Select one option
    component.filterOptions.options[0].isSelected = true;
    expect(component.headerText()).toEqual('Test Header (1 selected)');

    // Select two options
    component.filterOptions.options[1].isSelected = true;
    expect(component.headerText()).toEqual('Test Header (2 selected)');
  });

  it('should clearFilter', () => {
    component.filterOptions.options[0].isSelected = true;
    component.clearFilter();

    expect(component.filterOptions.options.length).toBe(2);

    expect(component.filterOptions.options[0].displayValue).toBe("display 1st option");
    expect(component.filterOptions.options[0].isSelected).toBe(false);
    expect(component.filterOptions.options[0].value).toBe("1st option");

    expect(component.filterOptions.options[1].displayValue).toBe("display 2nd option");
    expect(component.filterOptions.options[1].isSelected).toBe(false);
    expect(component.filterOptions.options[1].value).toBe("2nd option");
  })
});
