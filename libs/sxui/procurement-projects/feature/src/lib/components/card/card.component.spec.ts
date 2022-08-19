import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { CardComponent } from './card.component';

describe('FeatureCardsComponent', () => {
  let component: CardComponent;
  let fixture: ComponentFixture<CardComponent>;
  const router: Router = <any>{
    navigateByUrl() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CardComponent],
      providers: [{ provide: Router, useFactory: () => router }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create bomsCard', () => {
    component.cardModel = {
      title: 'procurementProjects.boms',
      image: 'bom',
      totalsText: '5 BOM',
    };

    expect(component).toBeTruthy();
  });

  it('should create ordersCard', () => {
    component.cardModel = {
      title: 'procurementProjects.orders',
      image: 'orders',
      totalsText: '',
    };

    expect(component).toBeTruthy();
  });

  it('should navigate to specified route when openCard was called with valid route', () => {
    fixture = TestBed.createComponent(CardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.route = '/bomlist';

    const routerStub = <Router>TestBed.inject(Router);
    const routeSpy = spyOn(routerStub, 'navigateByUrl');

    component.openCard();
    expect(routeSpy).toHaveBeenCalledWith(`/bomlist`);
  });

  it('should not navigate to specified route when openCard was called with invalid route', () => {
    fixture = TestBed.createComponent(CardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.route = '';

    const routerStub = <Router>TestBed.inject(Router);
    const routeSpy = spyOn(routerStub, 'navigateByUrl');

    component.openCard();
    expect(routeSpy).not.toHaveBeenCalled();
  });
});
