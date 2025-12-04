import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardComponent } from './card.component';
import { provideMockStore } from '@ngrx/store/testing';
import { ICard } from  '@hcworkspace/fabui/shared/data-access';
import { ModusWcButton, ModusWcBadge, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';

describe('CardComponent', () => {
  let component: CardComponent;
  let fixture: ComponentFixture<CardComponent>;

  const mockCards: ICard[] = [{
    name: 'Test Card',
    description: 'A test card description',
    statusColor: '#2563eb',
    statusText: 'Active',
    priorityColor: 'red',
    priorityText: 'High',
    location: 'Test Location',
    materialType: 'Test Material',
    estimatedCompletion: '2024-12-31',
    teamSize: 5,
    completion: 75,
    cardPhoto: 'test-photo-url',
    cardThumbnail: 'test-thumbnail-url',
    action: () => {},
    onCardClick: () => {},
    onImageError: (event: Event) => {},
    onImageLoad: (event: Event) => {},
  },
{
    name: 'Test Card 2',
    description: 'A test card description 2',
    statusColor: '#0e416c',
    statusText: 'Active',
    priorityColor: 'red',
    priorityText: 'High',
    location: 'Test Location',
    materialType: 'Test Material',
    estimatedCompletion: '2024-12-31',
    teamSize: 5,
    completion: 75,
    cardPhoto: 'test-photo-url',
    cardThumbnail: 'test-thumbnail-url',
    action: () => {},
    onCardClick: () => {},
    onImageError: (event: Event) => {},
    onImageLoad: (event: Event) => {},
}
];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CardComponent,
        ModusWcButton,
        ModusWcBadge,
        ModusWcProgress,
      ],
      providers: [provideMockStore({ initialState: {} })],
    }).compileComponents();

    fixture = TestBed.createComponent(CardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept card input', () => {
    component.cards.set(mockCards);
    fixture.detectChanges();
    expect(component.cards()).toEqual(mockCards);
  });

  it('should accept showEnhancedCards input', () => {
    component.showEnhancedCards.set(true);
    fixture.detectChanges();
    expect(component.showEnhancedCards()).toBeTrue();
  });

  it('should accept viewMode input', () => {
    component.viewMode.set(`list`);
    fixture.detectChanges();
    expect(component.viewMode()).toEqual(`list`);
  });

});
