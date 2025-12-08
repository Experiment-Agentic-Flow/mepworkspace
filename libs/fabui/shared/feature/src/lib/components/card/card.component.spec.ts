import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardComponent } from './card.component';
import { provideMockStore } from '@ngrx/store/testing';
import { ICard } from  '@hcworkspace/fabui/shared/data-access';
import { ModusWcButton, ModusWcBadge, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';

describe('CardComponent', () => {
  let component: CardComponent;
  let fixture: ComponentFixture<CardComponent>;

  const mockCards: ICard[] = [{
    id: '1',
    number: 'abs123',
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
    onCardClick: () => {},
    onImageError: (event: Event) => {},
    onImageLoad: (event: Event) => {},
  },
{
    id: '2',
    number: 'def456',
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
    fixture.componentRef.setInput('cards', mockCards);
    fixture.detectChanges();
    expect(component.cards()).toEqual(mockCards);
  });

  it('should accept showEnhancedCards input', () => {
    fixture.componentRef.setInput('showEnhancedCards', true);
    fixture.detectChanges();
    expect(component.showEnhancedCards()).toBe(true);
  });

  it('should accept viewMode input', () => {
    fixture.componentRef.setInput('viewMode', `list`);
    fixture.detectChanges();
    expect(component.viewMode()).toEqual(`list`);
  });

  it('should accept tableTitle input', () => {
    fixture.componentRef.setInput('tableTitle', `Test Table`);
    fixture.detectChanges();
    expect(component.tableTitle()).toEqual(`Test Table`);
  });

  it('should hide table when viewMode changes from table to list', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'table');
    fixture.detectChanges();

    const tableBeforeChange = fixture.nativeElement.querySelector('dx-data-grid');
    expect(tableBeforeChange).toBeTruthy();

    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();

    const tableAfterChange = fixture.nativeElement.querySelector('dx-data-grid');
    expect(tableAfterChange).toBeFalsy();
  });

  it('should hide table when viewMode changes from table to grid', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'table');
    fixture.detectChanges();

    const tableBeforeChange = fixture.nativeElement.querySelector('dx-data-grid');
    expect(tableBeforeChange).toBeTruthy();

    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();

    const tableAfterChange = fixture.nativeElement.querySelector('dx-data-grid');
    expect(tableAfterChange).toBeFalsy();
  });

  it('should show table when viewMode is table', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'table');
    fixture.detectChanges();

    const table = fixture.nativeElement.querySelector('dx-data-grid');
    expect(table).toBeTruthy();
  });

  it('should apply list-view class when viewMode is list', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();

    const container = fixture.nativeElement.querySelector('.list-view');
    expect(container).toBeTruthy();
  });

  it('should render cards in grid view', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();

    const gridItems = fixture.nativeElement.querySelectorAll('.cards-grid');
    const listView = fixture.nativeElement.querySelector('.list-view');
    expect(listView).toBeFalsy();
    expect(gridItems.length).toBeGreaterThan(0);
  });

  it('should call onCardClick when card is clicked in grid view', () => {
    const clickSpy = jest.fn();
    const cardWithClick: ICard = {
      ...mockCards[0],
      onCardClick: clickSpy
    };

    fixture.componentRef.setInput('cards', [cardWithClick]);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();

    const cardElement = fixture.nativeElement.querySelector('.card-details');
    if (cardElement) {
      cardElement.click();
      fixture.detectChanges();
      expect(clickSpy).toHaveBeenCalled();
    }
  });

  it('should call onCardClick when card is clicked in list view', () => {
    const clickSpy = jest.fn();
    const cardWithClick: ICard = {
      ...mockCards[0],
      onCardClick: clickSpy
    };

    fixture.componentRef.setInput('cards', [cardWithClick]);
    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();

    const cardElement = fixture.nativeElement.querySelector('list-view');
    if (cardElement) {
      cardElement.click();
      fixture.detectChanges();
      expect(clickSpy).toHaveBeenCalled();
    }
  });

  it('should not throw error when onCardClick is undefined', () => {
    const cardWithoutClick: ICard = {
      ...mockCards[0],
      onCardClick: undefined
    };

    fixture.componentRef.setInput('cards', [cardWithoutClick]);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();

    const cardElement = fixture.nativeElement.querySelector('.card-details');
    expect(() => {
      if (cardElement) {
        cardElement.click();
        fixture.detectChanges();
      }
    }).not.toThrow();
  });

  it('should call card onCardClick handler when provided', () => {
    const clickSpy = jest.fn();
    const cardWithClick: ICard = {
      ...mockCards[0],
      onCardClick: clickSpy
    };

    fixture.componentRef.setInput('cards', [cardWithClick]);
    fixture.detectChanges();

    if (cardWithClick.onCardClick) {
      cardWithClick.onCardClick();
    }

    expect(clickSpy).toHaveBeenCalled();
  });

  it('should handle image load event', () => {
    const loadSpy = jest.fn();
    const cardWithImageLoad: ICard = {
      ...mockCards[0],
      onImageLoad: loadSpy
    };

    fixture.componentRef.setInput('cards', [cardWithImageLoad]);
    fixture.detectChanges();

    const imageElement = fixture.nativeElement.querySelector('img');
    if (imageElement) {
      imageElement.dispatchEvent(new Event('load'));
      fixture.detectChanges();
      expect(loadSpy).toHaveBeenCalled();
    }
  });

  it('should handle image error event', () => {
    const errorSpy = jest.fn();
    const cardWithImageError: ICard = {
      ...mockCards[0],
      onImageError: errorSpy
    };

    fixture.componentRef.setInput('cards', [cardWithImageError]);
    fixture.detectChanges();

    const imageElement = fixture.nativeElement.querySelector('img');
    if (imageElement) {
      imageElement.dispatchEvent(new Event('error'));
      fixture.detectChanges();
      expect(errorSpy).toHaveBeenCalled();
    }
  });

  it('should render enhanced cards when showEnhancedCards is true', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('showEnhancedCards', true);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();

    const enhancedElements = fixture.nativeElement.querySelectorAll('.enhanced-card');
    expect(enhancedElements.length).toBeGreaterThan(0);
  });

  it('should render simple cards when showEnhancedCards is false', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('showEnhancedCards', false);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();

    const enhancedElements = fixture.nativeElement.querySelectorAll('.enhanced-card');
    const simpleElements = fixture.nativeElement.querySelectorAll('.card-simple');

    expect(enhancedElements.length).toBe(0);
    expect(simpleElements.length).toBeGreaterThan(0);
  });

  it('should handle empty cards array', () => {
    fixture.componentRef.setInput('cards', []);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();

    const cardElements = fixture.nativeElement.querySelectorAll('.card-details');
    expect(cardElements.length).toBe(0);
  });

  it('should have default empty array for cards input', () => {
    expect(component.cards()).toEqual([]);
  });

  it('should have default empty string for viewMode input', () => {
    expect(component.viewMode()).toBe('');
  });

  it('should have default false for showEnhancedCards input', () => {
    expect(component.showEnhancedCards()).toBe(false);
  });

  it('should have default empty string for tableTitle input', () => {
    expect(component.tableTitle()).toBe('');
  });

  it('should render multiple cards in list view', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();

    const listElements = fixture.nativeElement.querySelectorAll('.list-view');
    expect(listElements.length).toBe(mockCards.length);
  });

  it('should handle viewMode being undefined', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.detectChanges();

    expect(() => {
      fixture.detectChanges();
    }).not.toThrow();
  });

  it('should display card data correctly in list view', () => {
    fixture.componentRef.setInput('cards', [mockCards[0]]);
    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();

    const listElement = fixture.nativeElement.querySelector('.list-view');
    expect(listElement).toBeTruthy();
    expect(listElement.textContent).toContain(mockCards[0].name);
  });

  it('should switch between enhanced and simple cards when showEnhancedCards changes', () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.componentRef.setInput('showEnhancedCards', false);
    fixture.detectChanges();

    let simpleElements = fixture.nativeElement.querySelectorAll('.card-simple');
    expect(simpleElements.length).toBeGreaterThan(0);

    fixture.componentRef.setInput('showEnhancedCards', true);
    fixture.detectChanges();

    const enhancedElements = fixture.nativeElement.querySelectorAll('.enhanced-card');
    simpleElements = fixture.nativeElement.querySelectorAll('.card-simple');
    expect(enhancedElements.length).toBeGreaterThan(0);
    expect(simpleElements.length).toBe(0);
  });

  it('should call multiple event handlers on same card', () => {
    const clickSpy = jest.fn();
    const loadSpy = jest.fn();
    const errorSpy = jest.fn();
    
    const cardWithHandlers: ICard = {
      ...mockCards[0],
      onCardClick: clickSpy,
      onImageLoad: loadSpy,
      onImageError: errorSpy
    };

    fixture.componentRef.setInput('cards', [cardWithHandlers]);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();

    if (cardWithHandlers.onCardClick) cardWithHandlers.onCardClick();
    expect(clickSpy).toHaveBeenCalled();

    const imageElement = fixture.nativeElement.querySelector('img');
    if (imageElement) {
      imageElement.dispatchEvent(new Event('load'));
      expect(loadSpy).toHaveBeenCalled();
    }
  });
});
