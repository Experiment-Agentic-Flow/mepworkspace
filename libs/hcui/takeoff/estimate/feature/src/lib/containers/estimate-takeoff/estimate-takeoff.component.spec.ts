import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { UiCommonTestDoublesModule } from '@hcworkspace/shared/legacy/ui-common';
import { TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { EstimateTakeoffComponent } from './estimate-takeoff.component';
import { of } from 'rxjs';

describe('EstimateTakeoffComponent', () => {
  let component: EstimateTakeoffComponent;
  let fixture: ComponentFixture<EstimateTakeoffComponent>;

  beforeEach(waitForAsync(() => {
    const stateService = MockService(StateService, {
      hvacIndustryEnabled$: of(false),
      selectedEstimate$: of(<any>{ industry: undefined }),
      isAssembliesTakeoffEnabled$: of(false),
      featureDevRefactorTakeoff$: of(false),
      featureDevRefactorAssemblyTakeoff$: of(false),
    });

    TestBed.configureTestingModule({
      imports: [UiCommonTestDoublesModule, RouterTestingModule, HttpClientTestingModule, TranslocoModule],
      declarations: [EstimateTakeoffComponent, MockComponent(TakeoffToolbarComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateService },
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

  describe('custom item side panel', () => {
    it('should navigate to /estimate-takeoff/custom-item on onTakeOffToolbarCustomItem call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');
      component.onTakeoffToolbarCustomItem();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/custom-item');
    });

    it('should navigate to /estimate-takeoff/search on onTakeoffToolbarSearch call with featureDevRefactorTakeoff off', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      component.onTakeoffToolbarSearch();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/search');
    });

    it('should navigate to /estimate-takeoff/library/takeoff on onTakeoffToolbarSearch call with featureDevRefactorTakeoff on', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      const stateService = TestBed.inject(StateService);
      stateService.featureDevRefactorTakeoff$ = of(true);
      component.onTakeoffToolbarSearch();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/library/takeoff');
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

    it('should navigate to /estimate-takeoff/hvac/takeoff on onTakeoffToolbarHvac call', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      component.onTakeoffToolbarHvac();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/hvac/takeoff');
    });

    it('should navigate to /estimate-takeoff/assemblies on onTakeoffToolbarAssembliesTakeoff call with featureDevRefactorAssemblyTakeoff off', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      component.onTakeoffToolbarAssembliesTakeoff();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/assemblies');
    });

    it('should navigate to /estimate-takeoff/assembly/takeoff on onTakeoffToolbarAssembliesTakeoff callwith featureDevRefactorAssemblyTakeoff on', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigateByUrl');

      const stateService = TestBed.inject(StateService);
      stateService.featureDevRefactorAssemblyTakeoff$ = of(true);
      component.onTakeoffToolbarAssembliesTakeoff();

      expect(routerSpy).toHaveBeenCalledWith('/estimate-takeoff/assembly/takeoff');
    });
  });

  describe('Set active toolbar item based on takeoff url', () => {
    [
      { page: 'Audit Trail', toolbarOption: ToolbarOptions.AuditTrail },
      { page: 'Favorites', toolbarOption: ToolbarOptions.Favorites },
      { page: 'Library', toolbarOption: ToolbarOptions.Search },
      { page: 'Custom Items', toolbarOption: ToolbarOptions.CustomItem },
      { page: 'Assemblies', toolbarOption: ToolbarOptions.Assemblies },
    ].forEach(({ page, toolbarOption }) => {
      it(`should set '${toolbarOption}' as active toolbar item on '${page}' page`, () => {
        const router = TestBed.inject(Router);
        spyOnProperty(router, 'url').and.returnValue(`/${toolbarOption}`);

        const fixture = TestBed.createComponent(EstimateTakeoffComponent);
        const component = fixture.componentInstance;

        const spyDoCheck = spyOn(component, 'ngDoCheck').and.callThrough();
        component.ngDoCheck();

        fixture.detectChanges();

        const takeoffToolbar = fixture.debugElement
          .query(By.directive(TakeoffToolbarComponent))
          .injector.get(TakeoffToolbarComponent);
        expect(takeoffToolbar.activeToolbarItem).toEqual(toolbarOption);
        expect(spyDoCheck).toHaveBeenCalled();
      });
    });
  });
});
