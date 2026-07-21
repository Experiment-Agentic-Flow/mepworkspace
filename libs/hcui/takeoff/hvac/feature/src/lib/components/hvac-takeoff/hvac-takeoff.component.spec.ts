import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { TakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { HvacTakeoffPanelComponent } from '../hvac-takeoff-panel/hvac-takeoff-panel.component';
import { HvacTakeoffComponent } from './hvac-takeoff.component';

describe('HvacTakeoffComponent', () => {
  let coreTakeoffApi: CoreTakeoffApi;
  beforeEach(async () => {
    coreTakeoffApi = MockService(CoreTakeoffApi, {
      activeTakeoff$: of(<any>{
        id: 'takeoff_123',
        description: 'Test_description',
      }),
      takeoffFinished$: EMPTY,
    });

    const hvacTakeoffFacade = MockService(HvacTakeoffFacade);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        HvacTakeoffComponent,
        MockComponent(TakeoffSearchComponent),
        MockComponent(HvacTakeoffPanelComponent),
      ],
      providers: [
        { provide: CoreTakeoffApi, useFactory: () => coreTakeoffApi },
        { provide: HvacTakeoffFacade, useFactory: () => hvacTakeoffFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Takeoff Search', () => {
    it('should call the facade with details of the item that was selected for takeoff', () => {
      const hvacFacade = TestBed.inject(HvacTakeoffFacade);
      jest.spyOn(hvacFacade, 'contentSelected');

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      takeoffSearchComponent.takeoffClicked.emit({
        providerKey: 'provider',
        item: { id: 'item-id' },
        filterKey: '',
      });

      expect(hvacFacade.contentSelected).toHaveBeenCalledWith('provider', 'item-id');
      expect(fixture.componentInstance.isTakeoffPanelVisible).toBeTruthy();
    });
  });

  describe('constructor', () => {
    it('should set isTakeoffPanelVisible to false when takeoffFinished$ emits', () => {
      const takeoffFinishedSubject = new Subject<void>();
      coreTakeoffApi.takeoffFinished$ = takeoffFinishedSubject.asObservable();

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      const component = fixture.componentInstance;

      component.isTakeoffPanelVisible = true;
      fixture.detectChanges();

      takeoffFinishedSubject.next();

      expect(component.isTakeoffPanelVisible).toBeFalsy();
    });
  });
});
