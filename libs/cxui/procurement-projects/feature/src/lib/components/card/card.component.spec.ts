import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { CardModel } from '@hcworkspace/cxui/procurement-projects/model';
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

  it('should create', () => {
    component.cardModel = {
      title: 'procurementProjects.boms',
      image: 'bom',
      newsText: '1 New BOM',
      totalsText: '5 BOM',
    };

    expect(component).toBeTruthy();
  });

  it('should navigate to bomlist when call openCard', () => {
    fixture = TestBed.createComponent(CardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const routerStub = <Router>TestBed.inject(Router);
    const routeSpy = spyOn(routerStub, 'navigateByUrl');

    component.openCard();
    expect(routeSpy).toHaveBeenCalledWith(`/bomlist`);
  });
});
