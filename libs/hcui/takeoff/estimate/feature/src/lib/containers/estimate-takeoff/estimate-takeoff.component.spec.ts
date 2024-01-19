import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, fakeAsync, flush, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterEvent } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { UiCommonTestDoublesModule } from '@hcworkspace/shared/legacy/ui-common';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimateTakeoffComponent } from './estimate-takeoff.component';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffReplaceItemComponent } from '../../components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('EstimateTakeoffComponent', () => {
  let fixture: ComponentFixture<EstimateTakeoffComponent>;
  let component: EstimateTakeoffComponent;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;

  let router;
  const routerEvent$ = new BehaviorSubject<RouterEvent>(null);

  const takeoffPanelFacade = MockService(TakeoffPanelFacade, {
    isTakeoffPanelOpenForEdit$: of(false)
  });

  beforeEach(waitForAsync(() => {
    const stateService = MockService(StateService, {
      hvacIndustryEnabled$: of(false),
      selectedEstimate$: of(<any>{ industry: undefined }),
      isAssembliesTakeoffEnabled$: of(false),
      featureSaveEditedAssembly$: of(false),
    });

    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [
        UiCommonTestDoublesModule,
        RouterTestingModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [EstimateTakeoffComponent, MockComponent(TakeoffToolbarComponent), MockComponent(TakeoffReplaceItemComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateService },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: TakeoffPanelFacade, useValue: takeoffPanelFacade },
      ],
    }).overrideComponent(EstimateTakeoffComponent, {
      set: {
        providers: [
          {
            provide: TakeoffPanelFacade,
            useFactory: () => takeoffPanelFacade,
          },
        ],
      },
    })
    
    .compileComponents();

    router = TestBed.inject(Router);
    spyOnProperty(router, 'events').and.returnValue(routerEvent$.asObservable());
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Custom item side panel', () => {
    it('should navigate to /estimate-takeoff/custom-items/customtakeoff on onTakeoffToolbarSearch call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      const stateService = TestBed.inject(StateService);
      component.onTakeoffToolbarCustomItem();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/custom-items/customtakeoff');
    });

    it('should navigate to /estimate-takeoff/library/takeoff on onTakeoffToolbarSearch call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      const stateService = TestBed.inject(StateService);
      component.onTakeoffToolbarSearch();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/library/library-takeoff');
    });

    it('should navigate to /estimate-takeoff/audit-trail on onTakeoffToolbarAuditTrail call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      component.onTakeoffToolbarAuditTrail();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/audit-trail');
    });

    it('should navigate to /estimate-takeoff/favorite/takeoff on onTakeOffToolbarFavoritesTakeoff call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');
      const stateService = TestBed.inject(StateService);

      component.onTakeOffToolbarFavoritesTakeoff();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/favorite/favorite-takeoff');
    });

    it('should navigate to /estimate-takeoff/hvac/takeoff on onTakeoffToolbarHvac call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      component.onTakeoffToolbarHvac();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/hvac/takeoff');
    });


    it('should navigate to /estimate-takeoff/assembly/assemblytakeoff on onTakeoffToolbarAssembliesTakeoff', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      const stateService = TestBed.inject(StateService);
      component.onTakeoffToolbarAssembliesTakeoff();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/assembly/assemblytakeoff');
    });

    it('should navigate to /estimate-takeoff/estimate-assemblies/estimate-assemblies-takeoff on onTakeoffToolbarEstimateAssembliesTakeoff', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      const stateService = TestBed.inject(StateService);
      component.onTakeoffToolbarEstimateAssembliesTakeoff();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/estimate-assemblies/estimate-assemblies-takeoff');
    });
  });

  describe('isTakeoffPanelOpenForEdit$', () => {
    it('should disable Graphical Takeoff if true ', () => {
      const takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
      takeoffPanelFacade.isTakeoffPanelOpenForEdit$ = of(true);

      const fixture = TestBed.createComponent(EstimateTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.disableTakeoff).toBe(true);
    });
  });

  describe('Set active toolbar item based on takeoff url', () => {
    [
      { page: 'Audit Trail', path: './audit-trail', toolbarOption: ToolbarOptions.AuditTrail },
      { page: 'Favorites', path: './favorites', toolbarOption: ToolbarOptions.Favorites },
      { page: 'Assemblies', path: './assembly/takeoff', toolbarOption: ToolbarOptions.Assemblies },
      { page: 'EstimateAssemblies', path: './estimate-assemblies/takeoff', toolbarOption: ToolbarOptions.EstimateAssemblies },      
      { page: 'New Ductwork', path: './hvac/takeoff', toolbarOption: ToolbarOptions.HVAC },
      { page: 'Library', path: './library/takeoff', toolbarOption: ToolbarOptions.Search },
      { page: 'Custom Items', path: './custom-items/takeoff', toolbarOption: ToolbarOptions.CustomItem },
    ].forEach(({ page, path, toolbarOption }) => {
      it(`should set '${toolbarOption}' as active toolbar item on '${page}' page`, fakeAsync (() => {
        routerEvent$.next(new NavigationEnd(1, path, '/'));

        const fixture = TestBed.createComponent(EstimateTakeoffComponent);
        fixture.detectChanges();

        const takeoffToolbar = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(takeoffToolbar.activeToolbarItem).toEqual(toolbarOption);
        flush();
      }));
    });
  });

  describe('showHvacTakeoff$', () => {
    [null, undefined].forEach((testCase) => {
      it('should not emit when selectedEstimate is not set', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(testCase);

        fixture = TestBed.createComponent(EstimateTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const emits = [];
        component.showHvacTakeoff$.subscribe((result) => emits.push(result));

        expect(emits.length).toEqual(0);
      });
    });

    [
      { testSelectedEstimate: { industry: DiscriminatorIndustry.HVAC } as Estimate, isHvacEnabled: false },
      { testSelectedEstimate: { industry: DiscriminatorIndustry.Mechanical } as Estimate, isHvacEnabled: false },
      { testSelectedEstimate: { industry: DiscriminatorIndustry.Mechanical } as Estimate, isHvacEnabled: true },
    ].forEach((testCase) => {
      it('should emit false when the conditions for showing HVAC are not met', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(testCase.testSelectedEstimate);
        stateService.hvacIndustryEnabled$ = of(testCase.isHvacEnabled);

        fixture = TestBed.createComponent(EstimateTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const emits = [];
        component.showHvacTakeoff$.subscribe((result) => emits.push(result));

        expect(emits.length).toEqual(1);
        expect(emits[0]).toBeFalsy();
      });
    });

    it('should emit true when the conditions for showing HVAC are met', () => {
      const testSelectedEstimate = { industry: DiscriminatorIndustry.HVAC } as Estimate
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(testSelectedEstimate);
      stateService.hvacIndustryEnabled$ = of(true);

      fixture = TestBed.createComponent(EstimateTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const emits = [];
      component.showHvacTakeoff$.subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBeTruthy();
    });
  });
    
  describe('showAssembliesTakeoff$', () => {
    [null, undefined].forEach((testCase) => {
      it('should not emit when selectedEstimate is not set', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(testCase);
  
        fixture = TestBed.createComponent(EstimateTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const emits = [];
        component.showAssembliesTakeoff$.subscribe((result) => emits.push(result));
  
        expect(emits.length).toEqual(0);
      });
    });

    [
      { testSelectedEstimate: { industry: DiscriminatorIndustry.HVAC } as Estimate, isAssembliesTakeoffEnabled: true },
      { testSelectedEstimate: { industry: DiscriminatorIndustry.HVAC } as Estimate, isAssembliesTakeoffEnabled: false },
      { testSelectedEstimate: { industry: DiscriminatorIndustry.Mechanical } as Estimate, isAssembliesTakeoffEnabled: false },
    ].forEach((testCase) => {
      it('should emit false when the conditions for showing AssembliesTakeoff are not met', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(testCase.testSelectedEstimate);
        stateService.isAssembliesTakeoffEnabled$ = of(testCase.isAssembliesTakeoffEnabled);

        fixture = TestBed.createComponent(EstimateTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const emits = [];
        component.showHvacTakeoff$.subscribe((result) => emits.push(result));

        expect(emits.length).toEqual(1);
        expect(emits[0]).toBeFalsy();
      });
    });

    it('should emit true when the conditions for showing AssembliesTakeoff are met', () => {
      const testSelectedEstimate = { industry: DiscriminatorIndustry.HVAC } as Estimate
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(testSelectedEstimate);
      stateService.hvacIndustryEnabled$ = of(true);

      fixture = TestBed.createComponent(EstimateTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const emits = [];
      component.showHvacTakeoff$.subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBeTruthy();
    });
  });
  
  describe('showEstimateAssembliesTakeoff$', () => {
    [null, undefined].forEach((testCase) => {
      it('should not emit when selectedEstimate is not set', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(testCase);
  
        fixture = TestBed.createComponent(EstimateTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const emits = [];
        component.showEstimateAssembliesTakeoff$.subscribe((result) => emits.push(result));
  
        expect(emits.length).toEqual(0);
      });
    });

    [
      { isAssembliesTakeoffEnabled: false, featureDevEditAssemblyAfterTO: false },
      { isAssembliesTakeoffEnabled: false, featureDevEditAssemblyAfterTO: true },
      { isAssembliesTakeoffEnabled: true, featureDevEditAssemblyAfterTO: false },
    ].forEach((testCase) => {
      it('should emit false when the conditions for showing EstimateAssembliesTakeoff are not met', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of({} as Estimate);
        stateService.isAssembliesTakeoffEnabled$ = of(testCase.isAssembliesTakeoffEnabled);
        stateService.featureDevEditAssemblyAfterTO$ = of(testCase.featureDevEditAssemblyAfterTO);

        fixture = TestBed.createComponent(EstimateTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const emits = [];
        component.showEstimateAssembliesTakeoff$.subscribe((result) => emits.push(result));

        expect(emits.length).toEqual(1);
        expect(emits[0]).toBeFalsy();
      });
    });

    it('should emit true when the conditions for showing EstimateAssembliesTakeoff are met', () => {
      const testSelectedEstimate = { id: '1'} as Estimate
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(testSelectedEstimate);
      stateService.isAssembliesTakeoffEnabled$ = of(true);
      stateService.featureSaveEditedAssembly$  = of(true);

      fixture = TestBed.createComponent(EstimateTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const emits = [];
      component.showEstimateAssembliesTakeoff$.subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toBeTruthy();
    });
  });
  
  it('should call loadCustomItems when the replacement is successful', () => {
    fixture = TestBed.createComponent(EstimateTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const spy = spyOn(customItemsTakeoffFacade, 'loadCustomItems');

    component.onReplacementSuccess();

    expect(spy).toHaveBeenCalledOnceWith();
  });
});
