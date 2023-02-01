import { TestBed, waitForAsync } from '@angular/core/testing';
import { HvacTakeoffComponent } from './hvac-takeoff.component';
import { EMPTY, of } from 'rxjs';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { StateService } from '../../application-services/state.service';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('HvacTakeoffComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(StateService, {
      hvacContentProviders$: EMPTY,
    });
  
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, {
      activeTakeoff$: of(<any>{
        id: 'takeoff_123',
        description: 'Test_description'
      })
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [HvacTakeoffComponent, MockComponent(ContentSearchComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set default panel height', () => {
    const fixture = TestBed.createComponent(HvacTakeoffComponent);
    fixture.detectChanges();

    const panel = fixture.debugElement.query(By.css('#hvacSearchAndTakeoffContainer')).nativeElement as HTMLDivElement;
    expect(panel.style.height).toEqual('calc(100vh - 86px)');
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
        description: 'Test_description'
      });
    });
  });

  describe('get description', () => {
    it('should return the activeTakeoff description', () => {
      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.activeTakeoff = <any>{description: 'Test_description'};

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
      const transloco = TestBed.inject(TranslocoService);
      transloco.translateObject = jasmine
        .createSpy('')
        .and.returnValue('')
        .withArgs('takeoff.addTakeoffButton')
        .and.returnValue('translated-takeoff-button');

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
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

      const fixture = TestBed.createComponent(HvacTakeoffComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      expect(sharedTakeoffFacade.takeoffStarted).toHaveBeenCalled();
    });
  });
});
