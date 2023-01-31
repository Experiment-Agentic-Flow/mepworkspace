import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { MepCardComponent } from './mep-card.component';

describe('FeatureCardsComponent', () => {
  let component: MepCardComponent;
  let fixture: ComponentFixture<MepCardComponent>;
  const router: Router = <any>{
    navigateByUrl() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MepCardComponent],
      providers: [{ provide: Router, useFactory: () => router }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to specified route when openCard is called with valid route and navOnClick is true', () => {
    fixture = TestBed.createComponent(MepCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.route = '/link';
    component.navOnClick = true;

    const routerStub = <Router>TestBed.inject(Router);
    const routeSpy = spyOn(routerStub, 'navigateByUrl');

    component.openCard();
    expect(routeSpy).toHaveBeenCalledWith(`/link`);
  });

  it('should not navigate to specified route when openCard is called with invalid route and navOnClick is true', () => {
    fixture = TestBed.createComponent(MepCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.route = '';
    component.navOnClick = true;

    const routerStub = <Router>TestBed.inject(Router);
    const routeSpy = spyOn(routerStub, 'navigateByUrl');

    component.openCard();
    expect(routeSpy).not.toHaveBeenCalled();
  });

  it('should not navigate to specified route when openCard is called with valid route and navOnClick is false', () => {
    fixture = TestBed.createComponent(MepCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.route = '/link';
    component.navOnClick = false;

    const routerStub = <Router>TestBed.inject(Router);
    const routeSpy = spyOn(routerStub, 'navigateByUrl');

    component.openCard();
    expect(routeSpy).not.toHaveBeenCalled();
  });

  it('should not navigate to specified route when openCard is called with invalid route and navOnClick is false', () => {
    fixture = TestBed.createComponent(MepCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.route = '';
    component.navOnClick = false;

    const routerStub = <Router>TestBed.inject(Router);
    const routeSpy = spyOn(routerStub, 'navigateByUrl');

    component.openCard();
    expect(routeSpy).not.toHaveBeenCalled();
  });
});
