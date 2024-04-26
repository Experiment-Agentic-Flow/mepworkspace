import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationSkipped, Router, RouterEvent } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { UiCommonTestDoublesModule } from '@hcworkspace/shared/legacy/ui-common';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffReplaceItemComponent } from '../../components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffContainerComponent } from '../../components/takeoff-container/takeoff-container.component';
import { EstimateTakeoffComponent } from './estimate-takeoff.component';

describe('EstimateTakeoffComponent', () => {
  let fixture: ComponentFixture<EstimateTakeoffComponent>;
  let component: EstimateTakeoffComponent;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;

  let router;
  const routerEvent$ = new BehaviorSubject<RouterEvent>(null);

  beforeEach(async () => {
    const stateService = MockService(StateService, {
      featureSaveEditedAssembly$: of(false),
    });

    const coreTakeoffFacade = MockService(CoreTakeoffFacade, { takeoffStarted$: of() });

    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);

    await TestBed.configureTestingModule({
      imports: [
        UiCommonTestDoublesModule,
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
        MockComponent(TakeoffContainerComponent),
        MockComponent(TakeoffReplaceItemComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateService },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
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
    spyOnProperty(router, 'events').and.returnValue(routerEvent$.asObservable());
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
    const spy = spyOn(customItemsTakeoffFacade, 'loadCustomItems');

    component.onReplacementSuccess();

    expect(spy).toHaveBeenCalledOnceWith();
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
      component.takeoffContainer.activeToolbarItem = ToolbarOptions.CustomItem;
      fixture.detectChanges();

      const navigationSkippedEvent = new NavigationSkipped(1, '/estimate-takeoff', 'Already on the page');
      routerEvent$.next(navigationSkippedEvent);

      expect(component.takeoffContainer.activeToolbarItem).toBe(ToolbarOptions.AuditTrail);
      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.AuditTrail);
    });

    it('should not set activeBottomPanel with AuditTrail if activeToolbarItem is already set as AuditTrail', () => {
      component.takeoffContainer.activeToolbarItem = ToolbarOptions.AuditTrail;
      fixture.detectChanges();

      const navigationSkippedEvent = new NavigationSkipped(1, '/estimate-takeoff', 'Already on the page');
      routerEvent$.next(navigationSkippedEvent);

      expect(component.takeoffContainer.activeToolbarItem).toBe(ToolbarOptions.AuditTrail);
      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.AuditTrail);
    });
  });
});
