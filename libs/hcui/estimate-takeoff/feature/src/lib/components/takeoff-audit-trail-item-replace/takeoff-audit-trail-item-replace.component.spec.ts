import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffReplaceItemComponent } from './takeoff-audit-trail-item-replace.component';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';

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

describe('TakeoffReplaceItemComponent', () => {
  let component: TakeoffReplaceItemComponent;
  let fixture: ComponentFixture<TakeoffReplaceItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffReplaceItemComponent, SliderPanelMockComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Slider Panel', () => {
    let sliderPanelComponent: SliderPanelComponent;

    beforeEach(() => {
      sliderPanelComponent = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should open slider panel from bottom', () => {
      expect(sliderPanelComponent.slideDirection).toEqual('bottom');
    });

    it('should open slider panel from bottom', () => {
      expect(sliderPanelComponent.slideDirection).toEqual('bottom');
    });

    it('should show slider panel upto 70% height of screen', () => {
      expect(sliderPanelComponent.panelHeight).toEqual('70%');
    });

    it('should show slider panel upto 100% width of screen', () => {
      expect(sliderPanelComponent.panelWidth).toEqual('100%');
    });

    it('should slider panel show the close button', () => {
      expect(sliderPanelComponent.showCloseBtn).toBeTruthy();
    });

    it('should not hide the slider panel header', () => {
      expect(sliderPanelComponent.isHeaderHidden).toBeFalsy();
    });

    it("should close slider panel when slider panel's close icon clicked", () => {
      spyOn(component.closeReplaceItemSlider, 'emit');

      sliderPanelComponent.close.emit();

      expect(component.closeReplaceItemSlider.emit).toHaveBeenCalled();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should close the slider panel if user click outside of slider panel', () => {
      spyOn(component.closeReplaceItemSlider, 'emit');

      const assemblyItemSearchContainer = fixture.debugElement.query(By.css('.replace-item-container'))
        .nativeElement as HTMLDivElement;
      assemblyItemSearchContainer.click();

      expect(component.closeReplaceItemSlider.emit).toHaveBeenCalled();
    });

    it('should not close the slider panel if user click inside of slider panel', () => {
      spyOn(component.closeReplaceItemSlider, 'emit');

      const sliderPanelComponent = fixture.debugElement.query(By.directive(SliderPanelComponent)).nativeElement;
      sliderPanelComponent.click();

      expect(component.closeReplaceItemSlider.emit).not.toHaveBeenCalled();
    });
  });
});
