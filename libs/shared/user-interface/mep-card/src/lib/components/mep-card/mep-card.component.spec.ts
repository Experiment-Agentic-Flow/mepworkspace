import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { MepCardComponent } from './mep-card.component';

describe('FeatureCardsComponent', () => {
  let component: MepCardComponent;
  let fixture: ComponentFixture<MepCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MepCardComponent],
      providers: [{ provide: Router, useValue: { navigateByUrl: jest.fn() } },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(MepCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should navigate to specified route when openCard is called with valid route and navOnClick is true', () => {
    const routerStub = TestBed.inject(Router);
    const routeSpy = jest.spyOn(routerStub, 'navigateByUrl');

    createComponent();
    component.route = '/link';
    component.navOnClick = true;

    component.openCard();
    expect(routeSpy).toHaveBeenCalledWith('/link');
  });

  it('should not navigate to specified route when openCard is called with invalid route and navOnClick is true', () => {
    const routerStub = TestBed.inject(Router);
    const routeSpy = jest.spyOn(routerStub, 'navigateByUrl');

    createComponent();
    component.route = '';
    component.navOnClick = true;

    component.openCard();
    expect(routeSpy).not.toHaveBeenCalled();
  });

  it('should not navigate to specified route when openCard is called with valid route and navOnClick is false', () => {
    const routerStub = TestBed.inject(Router);
    const routeSpy = jest.spyOn(routerStub, 'navigateByUrl');

    createComponent();
    component.route = '/link';
    component.navOnClick = false;

    component.openCard();
    expect(routeSpy).not.toHaveBeenCalled();
  });

  it('should not navigate to specified route when openCard is called with invalid route and navOnClick is false', () => {
    const routerStub = TestBed.inject(Router) as Router;
    const routeSpy = jest.spyOn(routerStub, 'navigateByUrl');

    createComponent();
    component.route = '';
    component.navOnClick = false;

    component.openCard();
    expect(routeSpy).not.toHaveBeenCalled();
  });
});
