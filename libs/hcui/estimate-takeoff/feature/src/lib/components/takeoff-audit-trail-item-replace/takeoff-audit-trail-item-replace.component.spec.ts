import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { of, EMPTY, Subject, throwError } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { By } from '@angular/platform-browser';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffAuditTrailItemReplaceComponent } from './takeoff-audit-trail-item-replace.component';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { StateService } from '../../application-services/state.service';
import { Catalog, ContentProvider, EstimateLineItemCreationConfig } from '@hcworkspace/data-models/estimate-models';
import { ToastService } from '@hcworkspace/utils-common';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';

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

describe('TakeoffAuditTrailItemReplaceComponent', () => {
  let component: TakeoffAuditTrailItemReplaceComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailItemReplaceComponent>;

  beforeEach(async () => {
    const stateServiceStub = MockService(StateService, {
      assemblyAddItemFavoritesContentProviders$: of([
        <ContentProvider>{ providerKey: 'favorites', contentSearchConfig: { providerKey: 'favorites' } },
      ]),
      contentProviders$: of([
        <ContentProvider>{ providerKey: 'building-data', contentSearchConfig: { providerKey: 'favorites' } },
        <ContentProvider>{ providerKey: 'item-library', contentSearchConfig: { providerKey: 'item-library' } },
        <ContentProvider>{ providerKey: 'assemblies', contentSearchConfig: { providerKey: 'assemblies' } },
      ]),
      selectedEstimateId$: EMPTY,
      accessToken$: EMPTY,
      selectedDrawing$: of(<Drawing>{}),
    });
    const estimateTakeoffFacadeStub = <any>{
      addAssemblyItem() {},
    };
    const estimateLineItemServiceStub: EstimateLineItemService = <any>{
      getDataSourceConfiguration() {},
      addAssemblyItem() {},
    };
    const toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) {},
    };
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffAuditTrailItemReplaceComponent, SliderPanelMockComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailItemReplaceComponent);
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

      spyOn(component.closeAuditTrailItemReplace, 'emit');

      sliderPanelComponent.close.emit();

      expect(component.closeAuditTrailItemReplace.emit).toHaveBeenCalled();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should close the slider panel if user click outside of slider panel', () => {

      spyOn(component.closeAuditTrailItemReplace, 'emit');

      const assemblyItemSearchContainer = fixture.debugElement.query(By.css('.audittrail-item-replace-container'))
        .nativeElement as HTMLDivElement;
      assemblyItemSearchContainer.click();

      expect(component.closeAuditTrailItemReplace.emit).toHaveBeenCalled();
    });

    it('should not close the slider panel if user click inside of slider panel', () => {
      spyOn(component.closeAuditTrailItemReplace, 'emit');

      const sliderPanelComponent = fixture.debugElement.query(By.directive(SliderPanelComponent)).nativeElement;
      sliderPanelComponent.click();

      expect(component.closeAuditTrailItemReplace.emit).not.toHaveBeenCalled();
    });
  });
});
