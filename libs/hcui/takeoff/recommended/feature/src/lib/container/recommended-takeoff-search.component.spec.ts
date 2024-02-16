import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecommendedTakeoffSearchComponent } from './recommended-takeoff-search.component';
import { TakeoffRecommendedFeatureStateServiceInterface } from '../application-services/state.service';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { LibraryTakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/library/feature';


describe('RecommendedTakeoffSearchComponent', () => {
  let component: RecommendedTakeoffSearchComponent;
  let fixture: ComponentFixture<RecommendedTakeoffSearchComponent>;

  const stateService = MockService(TakeoffRecommendedFeatureStateServiceInterface, { 
    searchProviderConfigs$: EMPTY 
  });

  const coreTakeoffFacade = MockService(CoreTakeoffFacade,{
    takeoffFinished$: of()
  });

  const libraryTakeoffFacade = MockService(LibraryTakeoffFacade);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        RecommendedTakeoffSearchComponent,
        MockComponent(LibraryTakeoffPanelComponent),
      ],
      providers: [
        { provide: TakeoffRecommendedFeatureStateServiceInterface, useFactory: () => stateService },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: LibraryTakeoffFacade, useFactory: () => libraryTakeoffFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RecommendedTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the providerConfigs$', () => {
      const mockStateService = TestBed.inject(TakeoffRecommendedFeatureStateServiceInterface);
      const mockProviderConfigs = [<any>{ providerName: 'test' }];
      mockStateService.searchProviderConfigs$ = of(mockProviderConfigs);

      fixture = TestBed.createComponent(RecommendedTakeoffSearchComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.providerConfigs$.subscribe((result) => {
        expect(result).toEqual(mockProviderConfigs);
      });
    });
  });

 

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const unsubscribeSpy = jest.spyOn(component.destroyed$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});