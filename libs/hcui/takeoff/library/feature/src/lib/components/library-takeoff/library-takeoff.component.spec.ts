import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { featureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { LibraryTakeoffPanelComponent } from '../library-takeoff-panel/library-takeoff-panel.component';
import { LibraryTakeoffComponent } from './library-takeoff.component';

describe('LibraryTakeoffComponent', () => {

  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(HcuiTakeoffLibraryFeatureStateService, {
      searchProviderConfigs$: EMPTY,
    });

    const sharedTakeoffFacade = {
      takeoffContentSelected() {},
      cancelTakeoff$: new Subject(),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [LibraryTakeoffComponent, MockComponent(ContentSearchComponent), MockComponent(LibraryTakeoffPanelComponent)],
      providers: [
        { provide: HcuiTakeoffLibraryFeatureStateService, useFactory: () => stateServiceStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('Library search configuration', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService: HcuiTakeoffLibraryFeatureStateService = TestBed.inject(HcuiTakeoffLibraryFeatureStateService);
      stateService.searchProviderConfigs$ = of(<any>[{ providerKey: 'test' }]);

      const fixture = TestBed.createComponent(LibraryTakeoffComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options.providers).toEqual(<any>[{ providerKey: 'test' }]);
    });

    it('should configure the search add button text for takeoff', () => {
      const fixture = TestBed.createComponent(LibraryTakeoffComponent);

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual('sharedTakeoffFeatureEn.takeoff.addTakeoffButton');
    });
  });

  describe('onContentSearchReady', () => {
    it('should call takeoffContentSelected when a search item is added', () => {
      const sharedTakeoffFacade: SharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      spyOn(sharedTakeoffFacade, 'takeoffContentSelected');
      const options = {
        api: {
          events: {
            searchItemAdded$: of({
              data: {
                catalog: Catalog.Topaz,
                itemDescription: '',
                itemId: '',
              },
            }),
          },
        },
      };

      const fixture = TestBed.createComponent(LibraryTakeoffComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      expect(sharedTakeoffFacade.takeoffContentSelected).toHaveBeenCalled();
    });
  });

  describe('Auto Fittings', () => {
    it('should configure the takeoff panel with the automatic fittings enabled state', () => {
      const fixture = TestBed.createComponent(LibraryTakeoffComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.detectChanges();

      const panelComponent = fixture.debugElement
      .query(By.directive(LibraryTakeoffPanelComponent))
      .injector.get(LibraryTakeoffPanelComponent);

      expect(panelComponent.isAutoFittingsEnabled).toBeTrue();
    });
  });
});
