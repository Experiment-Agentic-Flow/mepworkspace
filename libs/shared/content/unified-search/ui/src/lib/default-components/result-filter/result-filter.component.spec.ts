import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import { ResultFilterComponent } from './result-filter.component';
import { ResultFilterItemComponent } from './result-filter-item/result-filter-item.component';
import { MockComponent, MockDirective } from 'ng-mocks';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('ResultFilterPanelComponent', () => {
  let component: ResultFilterComponent;
  let fixture: ComponentFixture<ResultFilterComponent>;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        ResultFilterComponent,
        MockComponent(ResultFilterItemComponent),
        MockComponent(DxTooltipComponent),
        MockDirective(DxTemplateDirective),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('Busy Spinner', () => {
    it('should show spinner when isLoading is true', () => {
      component.isLoading = true;
      fixture.detectChanges();

      const spinnerComponent = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerComponent.mepSpinner).toBeTruthy();
    });

    it('should not show spinner when isLoading is false', () => {
      component.isLoading = false;
      fixture.detectChanges();

      const spinnerComponent = fixture.debugElement
        .query(By.directive(SpinnerDirective))
        .injector.get(SpinnerDirective);
      expect(spinnerComponent.mepSpinner).toBeFalsy();
    });
  });

  describe('Filter Categories', () => {
    it('should show filter categories', () => {
      component.filterCategories = [
        {
          filterKey: 'productClass',
          filterTitle: 'Item Type',
          filterItems: [{ description: 'cable', isSelected: false }],
        },
      ];
      fixture.detectChanges();

      const resultFilterItemComponents = fixture.debugElement
        .queryAll(By.directive(ResultFilterItemComponent))
        .map((components) => components.injector.get(ResultFilterItemComponent));
      expect(resultFilterItemComponents[0].filterCategory).toEqual(component.filterCategories[0]);
    });

    it('should show horizontal line between each category', () => {
      component.filterCategories = [
        {
          filterKey: 'manufacturerName',
          filterTitle: 'Manufacturer',
          filterItems: [{ description: 'manufacturer1', isSelected: false }],
        },
        {
          filterKey: 'productClass',
          filterTitle: 'Item Type',
          filterItems: [{ description: 'cable', isSelected: false }],
        },
      ];
      fixture.detectChanges();

      const horizontalLines = fixture.debugElement
        .queryAll(By.css('.result-filter-item hr'))
        .map((element) => element.nativeElement as HTMLHRElement);
      expect(horizontalLines.length).toEqual(component.filterCategories.length - 1);
    });
  });

  describe('onFilterItemSelectionChanged', () => {
    it('should enable the apply filter button when filter item selected', () => {
      component.filterCategories = [
        {
          filterKey: 'productClass',
          filterTitle: 'Item Type',
          filterItems: [{ description: 'cable', isSelected: true }],
        },
      ];
      fixture.detectChanges();

      const components: Array<ResultFilterItemComponent> = fixture.debugElement
        .queryAll(By.directive(ResultFilterItemComponent))
        .map((component) => component.injector.get(ResultFilterItemComponent));
      components[0].filterItemSelectionChanged.emit();
      fixture.detectChanges();

      const applyFilterButton = fixture.debugElement.query(By.css('#apply-button')).nativeElement as HTMLButtonElement;
      expect(applyFilterButton.disabled).toBeFalsy();
    });
  });

  describe('Apply Filters', () => {
    it('should emit action when apply filter button is clicked', () => {
      component.filterCategories = [
        {
          filterKey: 'productClass',
          filterTitle: 'Item Type',
          filterItems: [{ description: 'cable', isSelected: true }],
        },
        {
          filterKey: 'manufacturerName',
          filterTitle: 'Manufacturer',
          filterItems: [{ description: 'manufacturer1', isSelected: false }],
        },
      ];
      fixture.detectChanges();
      const components: Array<ResultFilterItemComponent> = fixture.debugElement
        .queryAll(By.directive(ResultFilterItemComponent))
        .map((component) => component.injector.get(ResultFilterItemComponent));
      components[0].filterItemSelectionChanged.emit();
      fixture.detectChanges();
      jest.spyOn(component.resultFiltersApplied, 'emit');

      const applyFilterButton = fixture.debugElement.query(By.css('#apply-button')).nativeElement as HTMLButtonElement;
      applyFilterButton.click();

      expect(component.resultFiltersApplied.emit).toHaveBeenCalledWith([
        {
          filterKey: 'productClass',
          filterTitle: 'Item Type',
          filterItems: [{ description: 'cable', isSelected: true }],
        },
      ]);
    });
  });

  describe('Close Panel', () => {
    it('should emit a close event when close icon is clicked', () => {
      jest.spyOn(component.close, 'emit');

      const closeIconButton = fixture.debugElement.query(By.css('.close-icon-holder'))
        .nativeElement as HTMLButtonElement;
      closeIconButton.click();

      expect(component.close.emit).toHaveBeenCalled();
    });

    it('should emit a close event when close button is clicked', () => {
      jest.spyOn(component.close, 'emit');

      const closeIconButton = fixture.debugElement.query(By.css('#close-button')).nativeElement as HTMLButtonElement;
      closeIconButton.click();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });
});
