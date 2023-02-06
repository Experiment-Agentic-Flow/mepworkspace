import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { SavedOverlaysComponent } from '../saved-overlays/saved-overlays.component';
import { DrawingCompareSidePanelComponent } from './compare-drawing-side-panel.component';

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

describe('DrawingCompareSidePanelComponent', () => {
  let stateServiceMock: StateService;
  
  beforeEach(async () => {
    stateServiceMock = <any>{
      selectedEstimateId$: of('estimate-id'),
      drawingOverlays$: of([]),
    };

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        DrawingCompareSidePanelComponent,
        MockComponent(MepInfographicComponent),
        SliderPanelMockComponent,
        MockComponent(SavedOverlaysComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceMock }
      ],
    }).compileComponents();
  });

  it('should create', () => {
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

  it('should emit compareDrawingClicked when compare drawings is clicked', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.compareDrawingClicked, 'emit');
    component.onCompareDrawingsButtonClicked();

    expect(component.compareDrawingClicked.emit).toHaveBeenCalled();
  });

  describe('Saved Overlays List', () => {
    it('should show the saved overlays list if there are overlays saved', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.savedOverlays = [{id: "123", name: "Test1"} as DrawingOverlay];
      component.isOpen = true;
      
      fixture.detectChanges();

      const savedOverlaysComponent = fixture.debugElement.query(By.directive(SavedOverlaysComponent));
      expect(savedOverlaysComponent).not.toBeNull();
    });

    it('should not show the saved overlays list if there are no overlays saved', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.savedOverlays = [];
      component.isOpen = true;
      
      fixture.detectChanges();

      const savedOverlaysComponent = fixture.debugElement.query(By.directive(SavedOverlaysComponent));
      expect(savedOverlaysComponent).toBeNull();
    });
  });

  describe('No Saved Overlays Infographic', () => {
    it('should show the Infographic if there are no overlays saved', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.savedOverlays = [];
      component.isOpen = true;
      
      fixture.detectChanges();

      const mepInfographicComponent = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(mepInfographicComponent).not.toBeNull();
    });

    it('should not show the Infographic if there are overlays saved', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.savedOverlays = [{id: "123", name: "Test1"} as DrawingOverlay];
      component.isOpen = true;
      
      fixture.detectChanges();

      const mepInfographicComponent = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(mepInfographicComponent).toBeNull();
    });
    
  });
});
