import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import {
  ContentSearchProviderConfig
} from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffHvacFeatureStateServiceInterface } from '../../application-services/state.service';
import { HvacTakeoffPanelComponent } from '../hvac-takeoff-panel/hvac-takeoff-panel.component';
import { HvacTakeoffComponent } from './hvac-takeoff.component';

describe('HvacTakeoffComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(TakeoffHvacFeatureStateServiceInterface, {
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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        HvacTakeoffComponent,
        MockComponent(TakeoffSearchComponent),
        MockComponent(HvacTakeoffPanelComponent),
      ],
      providers: [
        { provide: TakeoffHvacFeatureStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: HvacTakeoffFacade, useFactory: () => hvacTakeoffFacade },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Takeoff Search', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService = TestBed.inject(TakeoffHvacFeatureStateServiceInterface);
      const providerSearchConfigs = [
        { providerKey: 'hvac-provider-1' },
        { providerKey: 'hvac-provider-2' },
      ] as ContentSearchProviderConfig[];

      const providers = [
        { contentSearchConfig: providerSearchConfigs[0] },
        { contentSearchConfig: providerSearchConfigs[1] },
      ] as any[];
      stateService.hvacContentProviders$ = of(providers);

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      expect(takeoffSearchComponent.providerConfigs).toEqual(providerSearchConfigs);
    });

    it('should call the facade with details of the item that was selected for takeoff', () => {
      const hvacFacade = TestBed.inject(HvacTakeoffFacade);
      spyOn(hvacFacade, 'contentSelected');

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      takeoffSearchComponent.takeoffClicked.emit({ providerKey: 'provider', item: { id: 'item-id' } });

      expect(hvacFacade.contentSelected).toHaveBeenCalledWith('provider', 'item-id');
    });
  });
});
