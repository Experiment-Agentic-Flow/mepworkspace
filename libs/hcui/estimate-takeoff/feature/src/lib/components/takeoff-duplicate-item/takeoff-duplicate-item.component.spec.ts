import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TakeoffDuplicateItemComponent } from './takeoff-duplicate-item.component';
import { SliderPanelComponent, SliderPanelTestDoubleComponent } from '@hcworkspace/hcui/shared/ui';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('TakeoffDuplicateItemComponent', () => {
  let component: TakeoffDuplicateItemComponent;
  let fixture: ComponentFixture<TakeoffDuplicateItemComponent>;

  beforeEach(
    waitForAsync(async () => {
      await TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [TakeoffDuplicateItemComponent, SliderPanelTestDoubleComponent],
        providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a translated title', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .withArgs('estimateTakeoff.duplicateItem.duplicateItem', undefined, 'en')
      .and.returnValue('translated-title');

    const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
    fixture.componentInstance.isOpen = true;
    fixture.detectChanges();

    const panelTitle = fixture.debugElement.query(By.css('#duplicateTakeoffTitle')).nativeElement as HTMLHeadingElement;

    expect(panelTitle.textContent).toContain('translated-title');
  });

  describe('Panel Visibility', () => {
    let sliderPanel: SliderPanelComponent;
    let fixture: ComponentFixture<TakeoffDuplicateItemComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();
      sliderPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should show the panel when input configured as open', () => {
      fixture.componentInstance.isOpen = false;
      fixture.detectChanges();

      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent))
        .componentInstance as SliderPanelComponent;

      expect(sliderPanel.isOpen).toBeTruthy();
    });

    it('should close the panel when input configured as NOT open', () => {
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      fixture.componentInstance.isOpen = false;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent));

      expect(sliderPanel).toBeNull();
    });

    it("should close the panel when slider panel close icon is clicked", () => {
      const component = fixture.componentInstance;
      spyOn(component.isOpenChange, 'emit');

      sliderPanel.close.emit();

      expect(component.isOpen).toBeFalsy();
    });

    it("should notify the consumer that the panel open state has changed", () => {
      const component = fixture.componentInstance;
      spyOn(component.isOpenChange, 'emit');

      sliderPanel.close.emit();

      expect(component.isOpenChange.emit).toHaveBeenCalled();
    });
  });
});
