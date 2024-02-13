import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecommendedTakeoffSearchComponent } from './recommended-takeoff-search.component';
import { TakeoffRecommendedFeatureStateServiceInterface } from '../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';


describe('RecommendedTakeoffSearchComponent', () => {
  let component: RecommendedTakeoffSearchComponent;
  let fixture: ComponentFixture<RecommendedTakeoffSearchComponent>;

  const stateService = MockService(TakeoffRecommendedFeatureStateServiceInterface, { 
    searchProviderConfigs$: EMPTY 
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RecommendedTakeoffSearchComponent],
      providers: [
        { provide: TakeoffRecommendedFeatureStateServiceInterface, useFactory: () => stateService },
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

  describe('ngOnInit', () => {
    it('should set the providerConfigs$', () => {
      const mockStateService = TestBed.inject(TakeoffRecommendedFeatureStateServiceInterface);
      const mockProviderConfigs = [<any>{ providerName: 'test' }];
      mockStateService.searchProviderConfigs$ = of(mockProviderConfigs);

      fixture = TestBed.createComponent(RecommendedTakeoffSearchComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      let actualConfigs: any;
      component.providerConfigs$.subscribe((result) => (actualConfigs = result));
      expect(actualConfigs).toEqual(mockProviderConfigs);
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