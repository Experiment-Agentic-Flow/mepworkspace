import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { ResultFilterPanelComponent } from './result-filter-panel.component';
import { ResultFilterItemComponent } from '../../custom-components/result-filter-item/result-filter-item.component';
import { MockComponent, MockDirective } from 'ng-mocks';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';

describe('ResultFilterPanelComponent', () => {
  let component: ResultFilterPanelComponent;
  let fixture: ComponentFixture<ResultFilterPanelComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        ResultFilterPanelComponent,
        MockComponent(ResultFilterItemComponent),
        MockComponent(DxTooltipComponent),
        MockDirective(DxTemplateDirective),
        MockDirective(SpinnerDirective),
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultFilterPanelComponent);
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
      component.filterCategories = [{ filterTitle: 'Item Type', filterItems: ['cable'] }];
      fixture.detectChanges();

      const resultFilterItemComponents = fixture.debugElement
        .queryAll(By.directive(ResultFilterItemComponent))
        .map((components) => components.injector.get(ResultFilterItemComponent));
      expect(resultFilterItemComponents[0].filterCategory).toEqual(component.filterCategories[0]);
    });

    it('should show horizontal line between each category', () => {
      component.filterCategories = [
        { filterTitle: 'Manufacturer', filterItems: ['manufacturer1'] },
        { filterTitle: 'Item Type', filterItems: ['cable'] },
      ];
      fixture.detectChanges();

      const horizontalLines = fixture.debugElement
        .queryAll(By.css('.result-filter-item hr'))
        .map((element) => element.nativeElement as HTMLHRElement);
      expect(horizontalLines.length).toEqual(component.filterCategories.length - 1);
    });
  });

  describe('Close Panel', () => {
    it('should emit a close event when close icon is clicked', () => {
      spyOn(component.close, 'emit');

      const closeIconButton = fixture.debugElement.query(By.css('.close-icon-holder'))
        .nativeElement as HTMLButtonElement;
      closeIconButton.click();

      expect(component.close.emit).toHaveBeenCalled();
    });

    it('should emit a close event when close button is clicked', () => {
      spyOn(component.close, 'emit');

      const closeIconButton = fixture.debugElement.query(By.css('#close-button')).nativeElement as HTMLButtonElement;
      closeIconButton.click();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });
});
