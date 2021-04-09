import { async, ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TakeoffBottomPanelComponent } from './takeoff-bottom-panel.component';
import { UiCommonModule } from "@hcworkspace/ui-common";
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';

@Component({ selector: 'mep-content-search', template: '' })
class MockContentSearchComponent {
}

describe('GraphicalPanelBottomComponent', () => {
  let component: TakeoffBottomPanelComponent;
  let fixture: ComponentFixture<TakeoffBottomPanelComponent>;

  @Component({ selector: 'mep-slider-panel', template: '' })
  class SliderPanelStub {
    @Input() canTrapFocus = true;
    @Input() isOpen = false;
    @Input() isFooterHidden = false;
    @Input() isHeaderHidden = false;
    @Input() showCloseBtn = true;
  }

  beforeEach(waitForAsync(() => {
    const contentSearchServiceStub = {
      options: {
        persistSearchState: false,
        actions: {
          addSearchItem: {},
        }
      },
      addSearchProvider() {},
      addSearchProviders() {}
    };

    const stateServiceStub = <any>{
      contentProviders$: of()
    }
    const translocoServceStub = {
      translateObject() { },
      config: {
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    TestBed.configureTestingModule({
      imports: [UiCommonModule],
      declarations: [
        TakeoffBottomPanelComponent,
        MockContentSearchComponent,
        SliderPanelStub
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServceStub },
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit true when closePanel is called', () => {
    spyOn(component.close, 'emit');

    component.closePanel();

    expect(component.close.emit).toHaveBeenCalledWith(true);
  });

  it('should set isPanelOpen to false when closePanel is called', () => {
    expect(component.isPanelOpen).toBe(true);

    component.closePanel();

    expect(component.isPanelOpen).toBe(false);
  });

  it('should add content search configuration for all content providers', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.contentProviders$ = of(<any>[
      { id: '1', contentSearchConfig: { providerKey: 'first' } },
      { id: '2', contentSearchConfig: { providerKey: 'second' } }
    ]);
    const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
    const addSearchProvidersSpy = spyOn(contentSearchService, 'addSearchProviders');

    fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(addSearchProvidersSpy).toHaveBeenCalledWith([{ providerKey: 'first' }, { providerKey: 'second' }]);
  });

  it('should add selected button text for takeoff in content search', () => {
    const translocoService = TestBed.inject(TranslocoService) as TranslocoService;
    translocoService.translateObject = () => <any>'add-takeoff-button';

    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    contentSearchService.options.actions.addSearchItem = { text: '' };

    const fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    const component = fixture.componentInstance;
    component.visible = true;
    fixture.detectChanges();



    expect(contentSearchService.options.actions.addSearchItem.text).toEqual('add-takeoff-button');
  });

  describe('onRemoveRow', () => {
    it('should emit removeRowFromAuditTrail event with the estimateLineitem', () => {
      const eventMock = <any>{
        id: "123456",
        itemDescription: "Test description"
      };

      const removeRowFromAuditTrailSpy = spyOn(component.removeRowFromAuditTrail, 'emit');
      component.onRemoveRow(eventMock);

      fixture.detectChanges();

      expect(removeRowFromAuditTrailSpy).toHaveBeenCalledWith(eventMock);
    });
  });

  describe('custom item', () => {
    it('handleCustomItemQuantityCleared should emit customItemQuantityCleared event', () => {
      spyOn(component.customItemQuantityCleared, 'emit');
      component.handleCustomItemQuantityCleared()

      fixture.detectChanges();
      expect(component.customItemQuantityCleared.emit).toHaveBeenCalled();
    });

    it('handleCustomItemDescriptionChanged should set the item description and  emit emitCustomItemChanged event', () => {
      component.customItem = <any>{ itemDescription:'old' };
      spyOn(component, 'emitCustomItemChanged' );
      component.handleCustomItemDescriptionChanged('new');

      fixture.detectChanges();

      expect(component.customItem.itemDescription).toEqual('new');
      expect(component.emitCustomItemChanged).toHaveBeenCalled();
    });


    it('handleCustomItemMeasureTypeChanged should set the measure type and  emit emitCustomItemChanged event', () => {
      component.customItem = <any>{ measureType: 'count' };
      spyOn(component, 'emitCustomItemChanged' );
      component.handleCustomItemMeasureTypeChanged('length');

      fixture.detectChanges();

      expect(component.customItem.measureType).toEqual('length');
      expect(component.emitCustomItemChanged).toHaveBeenCalled();
    });

    it('emitCustomItemChanged should emit customItemChanged event if description and measureType are present', () => {
      spyOn(component.customItemChanged, 'emit');
      component.customItem = <any>{ itemDescription:'old', measureType: 'count' };
      component.emitCustomItemChanged();
      fixture.detectChanges();
      expect(component.customItemChanged.emit).toHaveBeenCalled();
    });

    it('handleCustomItemFormSubmitted should emit customItemFormSubmitted event', () => {
      spyOn(component.customItemFormSubmitted, 'emit');

      const mockEventObject = { estimateItem: <any> { id:'item-id'}, node: <any> {}};
      component.handleCustomItemFormSubmitted(mockEventObject);

      expect(component.customItemFormSubmitted.emit).toHaveBeenCalledWith(mockEventObject);
    });

    it('handleCustomItemFormUpdated should emit customItemFormUpdated event', () => {
      spyOn(component.customItemFormUpdated, 'emit');

      const mockEstimateItem = <any>{ id:'item-id', itemDescription: 'item'};

      component.handleCustomItemFormUpdated(mockEstimateItem);
      fixture.detectChanges();
      expect(component.customItemFormUpdated.emit).toHaveBeenCalled();

    });

    it('handleCustomItemSelected should emit customItemSelected event', () => {
      spyOn(component.customItemSelected, 'emit');

      const mockEstimateItem = <any>{ id:'item-id', itemDescription: 'item'};

      component.handleCustomItemSelected(mockEstimateItem);
      fixture.detectChanges();
      expect(component.customItemSelected.emit).toHaveBeenCalled();

    });
  })
});
