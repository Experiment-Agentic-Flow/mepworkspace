import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SelectorFilterComponent } from './selector-filter.component';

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
