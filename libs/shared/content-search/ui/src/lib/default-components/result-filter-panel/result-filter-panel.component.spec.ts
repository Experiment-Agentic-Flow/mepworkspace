import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { ResultFilterPanelComponent } from './result-filter-panel.component';
import { ResultFilterItemComponent } from '../../custom-components/result-filter-item/result-filter-item.component';
import { MockComponent } from 'ng-mocks';
import { DxTooltipComponent } from 'devextreme-angular';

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

  describe('Filter Categories', () => {
    it('should show filter categories', () => {
      fixture = TestBed.createComponent(ResultFilterPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.filterCategories = [{ filterTitle: 'Item Type', filterItems: ['cable'] }];
      fixture.detectChanges();

      const resultFilterItemComponents = fixture.debugElement
        .queryAll(By.directive(ResultFilterItemComponent))
        .map((components) => components.injector.get(ResultFilterItemComponent));
      expect(resultFilterItemComponents[0].filterCategory).toEqual(component.filterCategories[0]);
    });

    it('should show horizontal line between each category', () => {
      fixture = TestBed.createComponent(ResultFilterPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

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
      fixture = TestBed.createComponent(ResultFilterPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component.close, 'emit');

      const closeIconButton = fixture.debugElement.query(By.css('.close-icon-holder'))
        .nativeElement as HTMLButtonElement;
      closeIconButton.click();

      expect(component.close.emit).toHaveBeenCalled();
    });

    it('should emit a close event when close button is clicked', () => {
      fixture = TestBed.createComponent(ResultFilterPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component.close, 'emit');

      const closeIconButton = fixture.debugElement.query(By.css('#close-button')).nativeElement as HTMLButtonElement;
      closeIconButton.click();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });
});
