import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { EstimateSetupComponent } from './estimate-setup.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { Routes, Router } from '@angular/router';
import { NavigationService } from '../services/navigation.service';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Location } from "@angular/common";


@Component({ template: '' })
class FakeComponent { }

describe('EstimateSetupComponent', () => {

  let location: Location;
  let router: Router;

  const routes: Routes = [
    { path: '', redirectTo: 'scheduleitems', pathMatch: 'full' },
    { path: 'scheduleitems', component: FakeComponent },
    { path: 'drawings', component: FakeComponent }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes)],
      providers: [
        { provide: NavigationService, useValue: { menuEstimateSetupItems$: <any>of([]) } }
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

    router.navigate(["scheduleitems"]);
    tick();
    fixture.detectChanges();

    expect(location.path()).toBe("/scheduleitems");
    expect(flexContainer.attributes['ng-reflect-ng-class'].value).toBe('estimate-setup-container-large');
  }));

  it('Should have the css class "estimate-setup-container" applied if the route does not contain "scheduleitems"', fakeAsync(async () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const flexContainer: HTMLElement = fixture.debugElement.query(By.css('.flex-container')).nativeElement;

    router.navigate(["drawings"]);
    tick();
    fixture.detectChanges();

    expect(location.path()).toBe("/drawings");
    expect(flexContainer.attributes['ng-reflect-ng-class'].value).toBe('estimate-setup-container');
  }));

  it('Should have the css class "card-xlarge" applied if the route contains "scheduleitems"', fakeAsync(async () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const flexContainer: HTMLElement = fixture.debugElement.query(By.css('.card')).nativeElement;

    router.navigate(["scheduleitems"]);
    tick();
    fixture.detectChanges();

    expect(location.path()).toBe("/scheduleitems");
    expect(flexContainer.attributes['ng-reflect-ng-class'].value).toBe('card-xlarge');
  }));

  it('Should have the css class "card-large" applied if the route does not contain "scheduleitems"', fakeAsync(async () => {
    const fixture = TestBed.createComponent(EstimateSetupComponent);
    const flexContainer: HTMLElement = fixture.debugElement.query(By.css('.card')).nativeElement;

    router.navigate(["drawings"]);
    tick();
    fixture.detectChanges();

    expect(location.path()).toBe("/drawings");
    expect(flexContainer.attributes['ng-reflect-ng-class'].value).toBe('card-large');
  }));
});
