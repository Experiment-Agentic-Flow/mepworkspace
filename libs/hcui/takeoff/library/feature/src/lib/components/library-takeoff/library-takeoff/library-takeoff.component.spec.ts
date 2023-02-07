import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { SharedTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { EventEmitter } from 'stream';
import { HcuiTakeoffLibraryFeatureStateService } from '../../../application-services/state.service';
import { LibraryTakeoffComponent } from './library-takeoff.component';

describe('LibraryTakeoffComponent', () => {
  let takeoffPanelFacade: any;

  beforeEach(waitForAsync(() => {
    const translocoServiceStub = {
      translateObject() {},
      config: {
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
      selectTranslate(key) {
        return of('test');
      },
    };

    const stateServiceStub = MockService(HcuiTakeoffLibraryFeatureStateService, {
      searchProviderConfigs$: EMPTY,
    });

    const sharedTakeoffFacade = MockService(SharedTakeoffFacade);
    takeoffPanelFacade = {
      cancelTakeoff$: new Subject(),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [LibraryTakeoffComponent, MockComponent(ContentSearchComponent)],
      providers: [
        { provide: HcuiTakeoffLibraryFeatureStateService, useFactory: () => stateServiceStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TakeoffPanelFacade, useFactory: () => takeoffPanelFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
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
    const fixture = TestBed.createComponent(LibraryTakeoffComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  it('should emit takeoffCancelled event when takeoff is cancelled', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffComponent);
    const component = fixture.componentInstance;

    const takeoffCancelledSpy = spyOn(component.takeoffCancelled, 'emit');
    takeoffPanelFacade.cancelTakeoff$.next();

    expect(takeoffCancelledSpy).toHaveBeenCalled();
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

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual('test');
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
});
