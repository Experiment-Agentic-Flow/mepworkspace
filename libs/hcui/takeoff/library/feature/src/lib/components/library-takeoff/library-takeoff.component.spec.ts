import { TestBed, waitForAsync } from '@angular/core/testing';
import { LibraryTakeoffComponent } from './library-takeoff.component';
import { EMPTY, of } from 'rxjs';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('LibraryTakeoffComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(HcuiTakeoffLibraryFeatureStateService, {
      searchProviderConfigs$: EMPTY,
    });
  
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [LibraryTakeoffComponent, MockComponent(ContentSearchComponent)],
      providers: [
        { provide: HcuiTakeoffLibraryFeatureStateService, useFactory: () => stateServiceStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set default panel height', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffComponent);
    fixture.detectChanges();

    const panel = fixture.debugElement.query(By.css('#librarySearchAndTakeoffContainer')).nativeElement as HTMLDivElement;
    expect(panel.style.height).toEqual('calc(100vh - 86px)');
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
      const transloco = TestBed.inject(TranslocoService);
      transloco.translateObject = jasmine
        .createSpy('')
        .and.returnValue('')
        .withArgs('takeoff.addTakeoffButton')
        .and.returnValue('translated-takeoff-button');

      const fixture = TestBed.createComponent(LibraryTakeoffComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'translated-takeoff-button'
      );
    });
  });

  describe('onContentSearchReady', () => {
    it('should call takeoffStarted when a search item is added', () => {
      const sharedTakeoffFacade: SharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      spyOn(sharedTakeoffFacade, 'takeoffStarted');
      const options = {
        api: {
          events: {
            searchItemAdded$: of({
              data: {
                catalog: Catalog.Topaz,
                itemDescription: '',
                itemId: '',
                itemType: '',
                manufacturerName: '',
                measureType: ItemMeasureType.Count,
              },
            }),
          },
        },
      };

      const fixture = TestBed.createComponent(LibraryTakeoffComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      expect(sharedTakeoffFacade.takeoffStarted).toHaveBeenCalled();
    });
  });
});
