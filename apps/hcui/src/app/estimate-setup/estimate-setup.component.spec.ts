import { TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { EstimateSetupComponent } from './estimate-setup.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { Routes, Router } from '@angular/router';
import { NavigationService } from '../services/navigation.service';
import { of, Observable, EMPTY } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Location } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { PersistConfigService, LicenseFacade } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoggerConfigService } from '@hcworkspace/logger';
import { DataPersistence } from '@nrwl/nx';
import { provideMockActions } from '@ngrx/effects/testing';
import { EffectsModule } from '@ngrx/effects';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { HcuiPicklistFeatureModule } from '@hcworkspace/hcui/picklist/feature';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import { DrawingsFacade } from '@hcworkspace/drawings';

@Component({ template: '' })
class FakeComponent {}

describe('EstimateSetupComponent', () => {
  const actions$: Observable<any> = <any>{};
  let location: Location;
  const scheduleItemsFacade = {
    unassignedScheduleItems$: of([]),
    SelectedScheduleItems$: of([]),
    loadUnassignedScheduleItems() {},
    setSelectedScheduleItems() {}
  };
  let router: Router;

  const routes: Routes = [
    { path: '', redirectTo: 'scheduleitems', pathMatch: 'full' },
    { path: 'systems', component: FakeComponent },
    { path: 'scheduleitems', component: FakeComponent },
    { path: 'drawings', component: FakeComponent }
  ];

  const scheduleItemsFacadeStub = <any>{
    unassignedScheduleItems$: of([]),
    loadUnassignedScheduleItems() {},
    setSelectedScheduleItems() {},
    SelectedScheduleItems$: of([])
  };

  const licenseFacadeStub = <any>{
    featureScheduleItems$: EMPTY
  };
  const drawingsFacadeStub = <any>{
    allDrawings$: EMPTY,
    convertingDrawings$: EMPTY
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        HcuiPicklistFeatureModule,
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        HttpClientTestingModule
      ],
      providers: [
        { provide: NavigationService, useValue: { menuEstimateSetupItems$: <any>of([]) } },
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub }
      ],
      declarations: [EstimateSetupComponent, FakeComponent]
    });

    router = TestBed.get(Router);
    location = TestBed.get(Location);
    router.initialNavigation();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should get the estimatesetup menu options from the Navigation service', () => {
    const navigationService: NavigationService = TestBed.get(NavigationService);
    navigationService.menuEstimateSetupItems$ = <any>of(['route1', 'route2']);

    const fixture = TestBed.createComponent(EstimateSetupComponent);

    const component = fixture.componentInstance;

    const emissions = [];
    component.menuEstimateSetupDataItems$.subscribe(v => emissions.push(v));
    fixture.detectChanges();

    expect(emissions).toEqual([['route1', 'route2']]);
  });

  it('Should have the css class "estimate-setup-container-large" applied if the route contains "scheduleitems"', fakeAsync(async () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const flexContainer: HTMLElement = fixture.debugElement.query(By.css('.flex-container')).nativeElement;

    router.navigate(['scheduleitems']);
    flush();
    fixture.detectChanges();

    expect(location.path()).toBe('/scheduleitems');
    expect(flexContainer.classList.contains('estimate-setup-container-large')).toBeTruthy();
    tick();
  }));

  it('Should have the css class "estimate-setup-container" applied if the route contains "systems"', fakeAsync(async () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const flexContainer: HTMLElement = fixture.debugElement.query(By.css('.flex-container')).nativeElement;

    router.navigate(['systems']);
    flush();
    fixture.detectChanges();

    expect(location.path()).toBe('/systems');
    expect(flexContainer.classList.contains('estimate-setup-container')).toBeTruthy();
    tick();
  }));

  it('Should have the css class "estimate-setup-container-large" applied if the route contains "drawings"', fakeAsync(async () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const flexContainer: HTMLElement = fixture.debugElement.query(By.css('.flex-container')).nativeElement;

    router.navigate(['drawings']);
    flush();
    fixture.detectChanges();

    expect(location.path()).toBe('/drawings');
    expect(flexContainer.classList.contains('estimate-setup-container-large')).toBeTruthy();
    tick();
  }));

  it('Should have the css class "card-xlarge" applied if the route contains "scheduleitems"', fakeAsync(async () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const flexContainer: HTMLElement = fixture.debugElement.query(By.css('.card')).nativeElement;

    router.navigate(['scheduleitems']);
    flush();
    fixture.detectChanges();

    expect(location.path()).toBe('/scheduleitems');
    expect(flexContainer.classList.contains('card-xlarge')).toBeTruthy();
    tick();
  }));

  it('Should have the css class "card-large" applied if the route contains "systems"', fakeAsync(async () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const flexContainer: HTMLElement = fixture.debugElement.query(By.css('.card')).nativeElement;

    router.navigate(['systems']);
    flush();
    fixture.detectChanges();

    expect(location.path()).toBe('/systems');
    expect(flexContainer.classList.contains('card-large')).toBeTruthy();
    tick();
  }));

  it('Should have the css class "card-xlarge-no-background" applied if the route contains "drawings"', fakeAsync(async () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const flexContainer: HTMLElement = fixture.debugElement.query(By.css('.card')).nativeElement;

    router.navigate(['drawings']);
    flush();
    fixture.detectChanges();

    expect(location.path()).toBe('/drawings');
    expect(flexContainer.classList.contains('card-xlarge-no-background')).toBeTruthy();
    tick();
  }));

  describe('estimate setup secondary menu', () => {
    it('should display the menu once the user has selected to upload a drawing and it is in the process of converting', fakeAsync(() => {
      const licenseFacade = TestBed.get(LicenseFacade) as LicenseFacade;
      licenseFacade.featureScheduleItems$ = of(true);

      const drawingsFacade = TestBed.get(DrawingsFacade) as DrawingsFacade;
      drawingsFacade.allDrawings$ = of([]);
      drawingsFacade.convertingDrawings$ = of(<any>[{}]);

      const router = TestBed.get(Router) as Router;
      router.navigate(['drawings']);
      flush();

      const fixture = TestBed.createComponent(EstimateSetupComponent);
      fixture.detectChanges();
      const secondaryNavigation = fixture.debugElement.query(By.css('#estimateSetupNavigation'));
      expect(secondaryNavigation).not.toBeNull();
    }));

    it('should display the menu when the user has uploaded drawings', fakeAsync(() => {
      const licenseFacade = TestBed.get(LicenseFacade) as LicenseFacade;
      licenseFacade.featureScheduleItems$ = of(true);

      const drawingsFacade = TestBed.get(DrawingsFacade) as DrawingsFacade;
      drawingsFacade.allDrawings$ = of(<any>[{ name: 'no-drawing' }, { name: 'drawing' }]);
      drawingsFacade.convertingDrawings$ = of(<any>[]);

      const router = TestBed.get(Router) as Router;
      router.navigate(['drawings']);
      flush();

      const fixture = TestBed.createComponent(EstimateSetupComponent);
      fixture.detectChanges();
      const secondaryNavigation = fixture.debugElement.query(By.css('#estimateSetupNavigation'));
      expect(secondaryNavigation).not.toBeNull();
    }));

    it('should display the menu when the user is not on the drawings tab', fakeAsync(() => {
      const licenseFacade = TestBed.get(LicenseFacade) as LicenseFacade;
      licenseFacade.featureScheduleItems$ = of(true);

      const drawingsFacade = TestBed.get(DrawingsFacade) as DrawingsFacade;
      drawingsFacade.allDrawings$ = of(<any>[]);
      drawingsFacade.convertingDrawings$ = of(<any>[]);

      const router = TestBed.get(Router) as Router;
      router.navigate(['scheduleitems']);
      flush();

      const fixture = TestBed.createComponent(EstimateSetupComponent);
      fixture.detectChanges();
      const secondaryNavigation = fixture.debugElement.query(By.css('#estimateSetupNavigation'));
      expect(secondaryNavigation).not.toBeNull();
    }));

    it('should NOT display the menu if the schedule items flag is turned off', fakeAsync(() => {
      const licenseFacade = TestBed.get(LicenseFacade) as LicenseFacade;
      licenseFacade.featureScheduleItems$ = of(false);

      const drawingsFacade = TestBed.get(DrawingsFacade) as DrawingsFacade;
      drawingsFacade.allDrawings$ = of(<any>[{}]);
      drawingsFacade.convertingDrawings$ = of(<any>[]);

      const router = TestBed.get(Router) as Router;
      router.navigate(['drawings']);
      flush();

      const fixture = TestBed.createComponent(EstimateSetupComponent);
      fixture.detectChanges();
      const secondaryNavigation = fixture.debugElement.query(By.css('#estimateSetupNavigation'));
      expect(secondaryNavigation).toBeNull();
    }));

    it('should NOT display the menu when on the drawings tab and the user has not yet uploaded any drawings', fakeAsync(() => {
      const licenseFacade = TestBed.get(LicenseFacade) as LicenseFacade;
      licenseFacade.featureScheduleItems$ = of(true);

      const drawingsFacade = TestBed.get(DrawingsFacade) as DrawingsFacade;
      drawingsFacade.allDrawings$ = of(<any>[]);
      drawingsFacade.convertingDrawings$ = of(<any>[]);

      const router = TestBed.get(Router) as Router;
      router.navigate(['drawings']);
      flush();

      const fixture = TestBed.createComponent(EstimateSetupComponent);
      fixture.detectChanges();
      const secondaryNavigation = fixture.debugElement.query(By.css('#estimateSetupNavigation'));
      expect(secondaryNavigation).toBeNull();
    }));
  });
});
