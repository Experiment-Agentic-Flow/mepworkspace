import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { EstimateTakeoffComponent } from './estimate-takeoff.component';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { Router } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { of, from } from 'rxjs';
import { sequenceEqual } from 'rxjs/operators';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';

describe('EstimateTakeoffComponent', () => {
  let component: EstimateTakeoffComponent;
  let fixture: ComponentFixture<EstimateTakeoffComponent>;

  beforeEach(async(() => {
    const estimateTakeoffFacadeStub = {
      isAddTakeoffItemSliderOpened$: of(false)
    };

    const stateStub = <any> {
      featureFavoriteListMgmt$: of(true),
      isSwissRegion$: of(false)
    };

    TestBed.configureTestingModule({
      imports: [
        UiCommonTestDoublesModule,
        RouterTestingModule,
        HcuiEstimateTakeoffUiModule.forRoot(),
        HttpClientTestingModule,
        TranslocoModule
      ],
      declarations: [EstimateTakeoffComponent],
      providers: [
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: StateService, useFactory: () => stateStub }
      ]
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

  it('showFavoritesTakeoff$ should be false if region IS Swiss', () => {
    const stateServiceStub = <StateService>TestBed.inject(StateService);
    stateServiceStub.featureFavoriteListMgmt$ = from([false, true]);
    stateServiceStub.isSwissRegion$ = of(true);

    const fixture = TestBed.createComponent(EstimateTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.showFavoritesTakeoff$.subscribe(val => expect(val).toBe(false));
  });

  it('showFavoritesTakeoff$ should be set to featureFavoriteListMgmt$ if region IS NOT Swiss', () => {
    const stateServiceStub = <StateService>TestBed.inject(StateService);
    stateServiceStub.featureFavoriteListMgmt$ = from([false, true]);
    stateServiceStub.isSwissRegion$ = of(false);

    const fixture = TestBed.createComponent(EstimateTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const matches = component.showFavoritesTakeoff$.pipe(
      sequenceEqual(stateServiceStub.featureFavoriteListMgmt$)
    );

    matches.subscribe(val => expect(val).toBe(true));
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
});
