import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ResultsFilterPanelComponent } from './results-filter-panel.component';

@Component({
  selector: 'mep-slider-panel',
  template: ` <ng-container>
    <ng-template
      *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()"
      [ngTemplateOutlet]="contentTemplateRef"
    ></ng-template>
  </ng-container>`,
  providers: [{ provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelMockComponent) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderPanelMockComponent extends MockComponent(SliderPanelComponent) {
  @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
}

describe('FilterPanelComponent', () => {
  let component: ResultsFilterPanelComponent;
  let fixture: ComponentFixture<ResultsFilterPanelComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ResultsFilterPanelComponent, SliderPanelMockComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultsFilterPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ResultsFilterPanelComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('Slider Panel', () => {
    let sliderPanelComponent: SliderPanelComponent;
    let fixture: ComponentFixture<ResultsFilterPanelComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(ResultsFilterPanelComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();
      sliderPanelComponent = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should check isOpen to true', () => {
      expect(sliderPanelComponent.isOpen).toBeTruthy();
    });

    it('should open slider panel from left', () => {
      expect(sliderPanelComponent.slideDirection).toEqual('left');
    });

    it('should show slider panel upto 100% height of screen', () => {
      expect(sliderPanelComponent.panelHeight).toEqual('100%');
    });

    it('should show slider panel upto 250 width of screen', () => {
      expect(sliderPanelComponent.panelWidth).toEqual('250');
    });

    it('should slider panel show the close button', () => {
      expect(sliderPanelComponent.showCloseBtn).toBeTruthy();
    });
    it('should not hide the slider footer', () => {
      expect(sliderPanelComponent.isFooterHidden).toBeFalsy();
    });

    it('should show tooltip for close icon', () => {
      expect(sliderPanelComponent.showCloseBtnTooltip).toBeTruthy();
    });

    it('should not hide the slider panel header', () => {
      expect(sliderPanelComponent.isHeaderHidden).toBeFalsy();
    });

    it('should pass tooltip title', () => {
      expect(sliderPanelComponent.closeBtnTooltipTitle).toEqual('en.close');
    });

    it("should close slider panel when slider panel's close icon clicked", () => {
      const component = fixture.componentInstance;
      spyOn(component.close, 'emit');

      sliderPanelComponent.close.emit();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });
});
