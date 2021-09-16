import { HttpClientTestingModule } from '@angular/common/http/testing';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { EstimateTakeoffComponent } from './estimate-takeoff.component';
import { RouterTestingModule } from '@angular/router/testing';
import {
  HcuiEstimateTakeoffUiModule,
  TakeoffToolbarComponent,
  ToolbarOptions,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import { Router } from '@angular/router';
import { TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';

describe('EstimateTakeoffComponent', () => {
  let component: EstimateTakeoffComponent;
  let fixture: ComponentFixture<EstimateTakeoffComponent>;

  beforeEach(waitForAsync(() => {
    const estimateTakeoffFacadeStub = {
      isAddTakeoffItemSliderOpened$: of(false),
    };

    const stateStub = <any>{
      featureFavoriteListMgmt$: of(true),
      featureNewApplicationNavigation$: of(false),
      isSwissRegion$: of(false),
    };

    TestBed.configureTestingModule({
      imports: [
        UiCommonTestDoublesModule,
        RouterTestingModule,
        HcuiEstimateTakeoffUiModule.forRoot(),
        HttpClientTestingModule,
        TranslocoModule,
      ],
      declarations: [EstimateTakeoffComponent],
      providers: [
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: StateService, useFactory: () => stateStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set new application navigation observable based on new application feature from state service', (done: DoneFn) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const newNavigationValues = [];

    const fixture = TestBed.createComponent(EstimateTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isNewApplicationNavigationEnabled$.subscribe((value) => {
      newNavigationValues.push(value);
      done();
    });
    expect(newNavigationValues.length).toBe(1);
    expect(newNavigationValues[0]).toEqual(true);
  });

  describe('showFavoritesTakeoff$', () => {
    [
      { hasFeature: true, expected: true },
      { hasFeature: false, expected: false },
    ].forEach(({ hasFeature, expected }) => {
      it(`should be ${expected} when featureFavoriteListMgmt$ is ${hasFeature}`, () => {
        const stateServiceStub = <StateService>TestBed.inject(StateService);
        stateServiceStub.featureFavoriteListMgmt$ = of(hasFeature);

        const fixture = TestBed.createComponent(EstimateTakeoffComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.showFavoritesTakeoff$.subscribe((val) => expect(val).toBe(expected));
      });
    });
  });

  describe('custom item side panel', () => {
    it('should navigate to /estimate-takeoff/custom-item on onTakeOffToolbarCustomItem call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');
      component.onTakeoffToolbarCustomItem();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/custom-item');
    });

    it('should navigate to /estimate-takeoff/search on onTakeoffToolbarSearch call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      component.onTakeoffToolbarSearch();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/search');
    });
    it('should set isCustomItemPanelOpen to false on second onTakeOffToolbarCustomItem call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');
      component.onTakeoffToolbarCustomItem();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/custom-item');
    });
    it('should navigate to /estimate-takeoff/audit-trail on onTakeoffToolbarAuditTrail call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      component.onTakeoffToolbarAuditTrail();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/audit-trail');
    });
    it('should navigate to /estimate-takeoff/favorites on onTakeOffToolbarFavoritesTakeoff call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      component.onTakeOffToolbarFavoritesTakeoff();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/favorites');
    });
  });

  describe('Set active toolbar item based on takeoff url', () => {
    [
      { page: 'Audit Trail', toolbarOption: ToolbarOptions.AuditTrail },
      { page: 'Favorites', toolbarOption: ToolbarOptions.Favorites },
      { page: 'Library', toolbarOption: ToolbarOptions.Search },
      { page: 'Custom Items', toolbarOption: ToolbarOptions.CustomItem },
    ].forEach(({ page, toolbarOption }) => {
      it(`should set '${toolbarOption}' as active toolbar item on '${page}' page`, () => {
        const router = TestBed.inject(Router);
        spyOnProperty(router, 'url').and.returnValue(`/${toolbarOption}`);

        const fixture = TestBed.createComponent(EstimateTakeoffComponent);
        fixture.detectChanges();

        const takeoffToolbar = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(takeoffToolbar.activeToolbarItem).toEqual(toolbarOption);
      });
    });
  });
});
