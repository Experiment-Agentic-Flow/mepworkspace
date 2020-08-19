import { TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { EstimateSetupComponent } from './estimate-setup.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { Routes, Router } from '@angular/router';
import { NavigationService } from '../services/navigation.service';
import { of, Observable } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Location } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { PersistConfigService, LicenseFacade } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoggerConfigService } from '@hcworkspace/logger';
import { DataPersistence } from '@nrwl/angular';
import { provideMockActions } from '@ngrx/effects/testing';
import { EffectsModule } from '@ngrx/effects';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { HcuiPicklistFeatureModule } from '@hcworkspace/hcui/picklist/feature';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';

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
    featureScheduleItems$: of({})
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
        { provide: PersistConfigService, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: LoggerConfigService, useValue: {} },
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacade },
        DataPersistence,
        provideMockActions(() => actions$),
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ],
      declarations: [EstimateSetupComponent, FakeComponent]
    });

    router = TestBed.get(Router);
    location = TestBed.get(Location);
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureScheduleItems$ = of(true);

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
});
