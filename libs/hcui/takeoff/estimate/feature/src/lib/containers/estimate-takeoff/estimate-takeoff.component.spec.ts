import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationSkipped, Router, RouterEvent } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { TakeoffReplaceItemComponent } from '../../components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { AdaptiveLayoutTakeoffContainerComponent } from '../../components/adaptive-layout-takeoff-container/adaptive-layout-takeoff-container.component';
import { EstimateTakeoffComponent } from './estimate-takeoff.component';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';

describe('EstimateTakeoffComponent', () => {
  let fixture: ComponentFixture<EstimateTakeoffComponent>;
  let component: EstimateTakeoffComponent;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;
  let splitWindowDrawingFacadeMock: Partial<SplitWindowDrawingFacade>;

  let router;
  const routerEvent$ = new BehaviorSubject<RouterEvent>(null);
  const isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

  beforeEach(async () => {
    const coreTakeoffFacade = MockService(CoreTakeoffFacade, { takeoffStarted$: of() });
    
    splitWindowDrawingFacadeMock = {
      isWindowDrawingDetached$: isWindowDrawingDetached$.asObservable(),
      selectAnnotationByEstimateLineItemId: jest.fn()
    };

    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        EstimateTakeoffComponent,
        MockComponent(AdaptiveLayoutTakeoffContainerComponent),
        MockComponent(TakeoffReplaceItemComponent),
      ],
      providers: [
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacadeMock }
      ],
    })
      .overrideComponent(EstimateTakeoffComponent, {
        set: {
          providers: [
            {
              provide: CoreTakeoffFacade,
              useFactory: () => coreTakeoffFacade,
            },
          ],
        },
      })

      .compileComponents();

    router = TestBed.inject(Router);
    jest.spyOn(router, 'events', 'get').mockReturnValue(routerEvent$.asObservable());
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Linked Takeoff', () => {
    [
      { isLinked: true, isDisabled: true },
      { isLinked: true, isDisabled: true },
    ].forEach((testCase) => {
      it(`should disable Graphical Takeoff when takeoff is started and linked is ${testCase.isLinked} `, () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.takeoffStarted$ = of({ isLinked: testCase.isLinked } as ActiveTakeoff);

        const fixture = TestBed.createComponent(EstimateTakeoffComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.disableTakeoff).toBe(testCase.isDisabled);
      });
    });
  });

  it('should call loadCustomItems when the replacement is successful', () => {
    fixture = TestBed.createComponent(EstimateTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const spy = jest.spyOn(customItemsTakeoffFacade, 'loadCustomItems');

    component.onReplacementSuccess();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  describe('onTakeoffToolbarMenuClicked', () => {
    [
      TakeoffBottomPanelType.Assemblies,
      TakeoffBottomPanelType.AuditTrail,
      TakeoffBottomPanelType.CustomItem,
      TakeoffBottomPanelType.EstimateAssemblies,
      TakeoffBottomPanelType.Favorites,
      TakeoffBottomPanelType.HVAC,
      TakeoffBottomPanelType.Library,
      TakeoffBottomPanelType.Recommended,
    ].forEach((testCase) => {
      it(`should set the ${testCase} bottom panel`, () => {
        component.activeBottomPanel = undefined;

        component.onTakeoffToolbarMenuClicked(testCase);

        expect(component.activeBottomPanel).toBe(testCase);
      });
    });
  });

  describe('routing', () => {
    it('should set activeBottomPanel with AuditTrail when navigating to the route with the path: /estimate-takeoff', () => {
      component.activeBottomPanel = TakeoffBottomPanelType.CustomItem;
      fixture.detectChanges();

      const navigationSkippedEvent = new NavigationSkipped(1, '/estimate-takeoff', 'Already on the page');
      routerEvent$.next(navigationSkippedEvent);

      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.AuditTrail);
    });
  });

  describe('Split window mode', () => {
    it('should set isSplitAuditTrailMode$ to true', () => {
      isWindowDrawingDetached$.next(true);
      fixture.detectChanges();
      
      let splitMode: boolean;
      component.isSplitAuditTrailMode$.subscribe(mode => splitMode = mode);
      
      expect(splitMode).toBe(true);
    });
    
    it('should forward item ID to splitWindowDrawingFacade when onSelectItemIdFromAuditTrail is called', () => {
      const testId = 'test-item-123';
      component.onSelectItemIdFromAuditTrail(testId);
      
      expect(splitWindowDrawingFacadeMock.selectAnnotationByEstimateLineItemId).toHaveBeenCalledWith(testId);
    });
    
    it('should allow programmatic toggling of separate windows mode', () => {
      component.toggleSeparateWindowsMode(false);
      let splitMode: boolean;
      component.isSplitAuditTrailMode$.subscribe(mode => splitMode = mode);
      
      expect(splitMode).toBe(false);
      
      component.toggleSeparateWindowsMode(true);
      expect(splitMode).toBe(true);
    });
  });
});
