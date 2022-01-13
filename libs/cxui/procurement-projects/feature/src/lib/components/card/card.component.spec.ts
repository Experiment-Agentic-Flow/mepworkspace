import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardModel } from '@hcworkspace/cxui/procurement-projects/model';
import { CardComponent } from './card.component';

describe('FeatureCardsComponent', () => {
  let component: CardComponent;
  let fixture: ComponentFixture<CardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CardComponent],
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
});
