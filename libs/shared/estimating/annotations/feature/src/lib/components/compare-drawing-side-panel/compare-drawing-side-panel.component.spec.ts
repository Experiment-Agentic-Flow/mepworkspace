import { Component, Input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { DrawingCompareSidePanelComponent } from './compare-drawing-side-panel.component';

@Component({ selector: 'mep-slider-panel', template: '<h2 id="drawingComparePanelHeaderTitle"></h2>' }) //!MW!
class SliderPanelStub {
  @Input() canTrapFocus = false;
  @Input() isOpen = true;
  @Input() isFooterHidden = false;
  @Input() isHeaderHidden = false;
  @Input() showCloseBtn = true;
  @Input() panelWidth = 382;
  @Input() panelTopPosition = '39px';
  @Input() panelHeight = 'calc(100% - 86px)';
  @Input() showMepBusy = false;
  @Input() mepBusySize = 'small';
}

describe('DrawingCompareSidePanelComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        DrawingCompareSidePanelComponent,
        SliderPanelStub,
        MockComponent(MepInfographicComponent),
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  fit('should create', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit drawingComparePanelCancelled when panel is closed', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.drawingComparePanelCancelled, 'emit');
    component.onPanelClosed();

    expect(component.drawingComparePanelCancelled.emit).toHaveBeenCalled();
  });

  fdescribe('No Overlays Placeholder', () => {
    fit('should show the No Overlays placeholder when there are no overlays', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      component.savedOverlays = false;
      fixture.detectChanges();

      const title = fixture.debugElement.query(By.css('#drawingComparePanelHeaderTitle')); //!MW!
      console.log('title:', title); //!MW! - title is found because it's set in  the stubbed template

      const placeholder = fixture.debugElement.query(By.css('#noSavedOverlays'));
      console.log('placeholder:', placeholder); //!MW! - placeholder is undefined of course

      expect(placeholder).not.toBeNull();
    });

    it('should NOT show the No Overlays placeholder when overlays exist', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      component.savedOverlays = true;
      fixture.detectChanges();

      const placeholder = fixture.debugElement.query(By.css('#noSavedOverlays'));

      expect(placeholder).toBeNull();
    });
  });
});
