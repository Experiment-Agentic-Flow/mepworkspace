import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateSetupComponent } from './estimate-setup.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { NavigationService } from '../services/navigation.service';
import { of } from 'rxjs';


@Component({ template: '' })
class FakeComponent {}

describe('EstimateSetupComponent', () => {
  

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([])
      ],
      providers: [
        {
            provide: NavigationService, useValue: {
              menuEstimateSetupItems$: <any>of([])
          }
        }],
      declarations: [ EstimateSetupComponent, FakeComponent ]
    })
    .compileComponents();
  }));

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
});