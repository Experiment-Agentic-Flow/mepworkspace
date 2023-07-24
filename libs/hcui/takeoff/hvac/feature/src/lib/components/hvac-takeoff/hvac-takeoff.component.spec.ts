import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { HvacTakeoffComponent } from './hvac-takeoff.component';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';

describe('HvacTakeoffComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(StateService, {
      hvacContentProviders$: EMPTY,
    });

    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, {
      activeTakeoff$: of(<any>{
        id: 'takeoff_123',
        description: 'Test_description',
      }),
    });

    const hvacTakeoffFacade = MockService(HvacTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [HvacTakeoffComponent, MockComponent(ContentSearchComponent), MockComponent(TakeoffPanelComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: HvacTakeoffFacade, useFactory: () => hvacTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'sharedTakeoffFeature',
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

  describe('Takeoff Panel', () => {
    it('should set a translated panel title', () => {
      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.detectChanges();

      let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
      expect(panel.title).toEqual('en.sharedTakeoffFeature.takeoffPanel.takeoffItem');
    });
  });

  describe('ngOnInit', () => {
    it('should set the active takeoff', () => {
      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      const component = fixture.componentInstance;
      component.activeTakeoff = null;

      fixture.detectChanges();

      component.ngOnInit();

      expect(component.activeTakeoff).toEqual(<any>{
        id: 'takeoff_123',
        description: 'Test_description',
      });
    });
  });

  describe('get description', () => {
    it('should return the activeTakeoff description', () => {
      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.activeTakeoff = <any>{ description: 'Test_description' };

      const result = component.description;

      expect(result).toEqual('Test_description');
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from observables', () => {
      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      const component = fixture.componentInstance;
      const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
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
        'sharedTakeoffFeatureEn.takeoff.addTakeoffButton'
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

      expect(hvacTakeoffFacade.takeoffContentSelected).toHaveBeenCalledWith(<any>{catalog: Catalog.Topaz, itemId: 'item-id'});
    });
  });
});
