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
      addSearchProvider() {}
    };

    const stateServiceStub = <any>{
      get contentProviders$() { return of([{}]) }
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
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(<any>[
      { id: '1', contentSearchConfig: { providerKey: 'first' } },
      { id: '2', contentSearchConfig: { providerKey: 'second' } }
    ]));

    const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
    const addSearchProviderSpy = spyOn(contentSearchService, 'addSearchProvider').and.callFake(() => { });

    fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(addSearchProviderSpy.calls.allArgs()).toEqual([
      <any>[{ providerKey: 'first' }],
      <any>[{ providerKey: 'second' }]
    ]);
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
});
