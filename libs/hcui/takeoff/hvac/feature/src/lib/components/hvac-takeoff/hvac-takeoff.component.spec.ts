import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from ' from '@hcworkspace/hcui/takeoff/core/data-access';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { HvacTakeoffPanelComponent } from '../hvac-takeoff-panel/hvac-takeoff-panel.component';
import { HvacTakeoffComponent } from './hvac-takeoff.component';
import { featureScopeName } from '@hcworkspace/hcui/takeoff/core/feature';

describe('HvacTakeoffComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(StateService, {
      hvacContentProviders$: of(<any>[{ id: '1', contentSearchConfig: { providerKey: 'hvac' } }]),
    });

    const coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      activeTakeoff$: of(<any>{
        id: 'takeoff_123',
        description: 'Test_description',
      }),
    });

    const hvacTakeoffFacade = MockService(HvacTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        HvacTakeoffComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(HvacTakeoffPanelComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: HvacTakeoffFacade, useFactory: () => hvacTakeoffFacade },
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
    const fixture = TestBed.createComponent(HvacTakeoffComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('HVAC search configuration', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.hvacContentProviders$ = of(<any>[{ id: '1', contentSearchConfig: { providerKey: 'hvac' } }]);

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options.providers).toEqual(<any>[{ providerKey: 'hvac' }]);
    });

    it('should configure the search add button text for takeoff', () => {
      const fixture = TestBed.createComponent(HvacTakeoffComponent);

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'coreTakeoffFeatureEn.takeoff.addTakeoffButton'
      );
    });
  });

  describe('onContentSearchReady', () => {
    it('should call takeoffContentSelected when a search item is added', () => {
      const hvacTakeoffFacade = TestBed.inject(HvacTakeoffFacade);
      spyOn(hvacTakeoffFacade, 'takeoffContentSelected');
      const options = {
        api: {
          events: {
            searchItemsAdded$: of({
              data: [
                {
                  catalog: Catalog.Topaz,
                  itemId: 'item-id',
                },
              ],
            }),
          },
        },
      };

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      expect(hvacTakeoffFacade.takeoffContentSelected).toHaveBeenCalledWith(<any>{
        catalog: Catalog.Topaz,
        itemId: 'item-id',
      });
    });
  });
});
