import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ICard } from '@hcworkspace/fabui/shared/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { ModusWcBadge, ModusWcButton, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { CardComponent } from './card.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import enUS from '../../assets/i18n/en-US.json';
import enGB from '../../assets/i18n/en-GB.json';

describe('CardComponent', () => {
  let component: CardComponent;
  let fixture: ComponentFixture<CardComponent>;

  const mockCards: ICard[] = [
    {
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
    },
  ];


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CardComponent,
        ModusWcButton,
        ModusWcBadge,
        ModusWcProgress,
        TranslocoTestingModule.forRoot({
          langs: {
            'en-US': { sharedComponents: enUS },
            'en-GB': { sharedComponents: enGB },
          },
          translocoConfig: {
            availableLangs: ['en-US', 'en-GB'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [provideMockStore({ initialState: {} }),
        provideZoneChangeDetection()
      ],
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

  it('should hide table when viewMode changes from table to list', async () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'table');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const tableBeforeChange = fixture.nativeElement.querySelector('dx-data-grid');
    expect(tableBeforeChange).toBeTruthy();

    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const tableAfterChange = fixture.nativeElement.querySelector('dx-data-grid');
    expect(tableAfterChange).toBeFalsy();
  });

  it('should hide table when viewMode changes from table to grid', async () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'table');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const tableBeforeChange = fixture.nativeElement.querySelector('dx-data-grid');
    expect(tableBeforeChange).toBeTruthy();

    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const tableAfterChange = fixture.nativeElement.querySelector('dx-data-grid');
    expect(tableAfterChange).toBeFalsy();
  });

  it('should show table when viewMode is table', async () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'table');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const table = fixture.nativeElement.querySelector('dx-data-grid');
    expect(table).toBeTruthy();
  });

  it('should apply list-view class when viewMode is list', async () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const container = fixture.nativeElement.querySelector('.list-view');
    expect(container).toBeTruthy();
  });

  it('should render cards in grid view', async () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const gridItems = fixture.nativeElement.querySelectorAll('.cards-grid');
    const listView = fixture.nativeElement.querySelector('.list-view');
    expect(listView).toBeFalsy();
    expect(gridItems.length).toBeGreaterThan(0);
  });

  it('should emit onCardClick when card is clicked in grid view', async () => {
    const clickSpy = jest.spyOn(fixture.componentInstance.cardClicked, 'emit');

    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const cardElement = fixture.nativeElement.querySelector('.card-details');
    if (cardElement) {
      cardElement.click();
      fixture.detectChanges();
      expect(clickSpy).toHaveBeenCalledWith(mockCards[0]);
    }
  });

  it('should emit onCardClick when card is clicked in list view', async () => {
    const clickSpy = jest.spyOn(fixture.componentInstance.cardClicked, 'emit');

    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const cardElement = fixture.nativeElement.querySelector('.list-view');
    if (cardElement) {
      component.onCardClick(mockCards[0]);
      fixture.detectChanges();
      expect(clickSpy).toHaveBeenCalledWith(mockCards[0]);
    }
  });
  it('should handle image load error', () => {
    const mockImg = document.createElement('img');
    const event = { target: mockImg } as any;
    const imageErrorSpy = jest.spyOn(fixture.componentInstance.imageError, 'emit');
    component.onImageError(event);
    expect(imageErrorSpy).toHaveBeenCalled();
  });

  it('should handle image load success', () => {
    const mockImg = document.createElement('img');
    const event = { target: mockImg } as any;
    expect(() => component.onImageLoad(event)).not.toThrow();
  });

  it('should render simple cards when showEnhancedCards is false', async () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('showEnhancedCards', false);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const enhancedElements = fixture.nativeElement.querySelectorAll('.enhanced-card');
    const simpleElements = fixture.nativeElement.querySelectorAll('.card-simple');

    expect(enhancedElements.length).toBe(0);
    expect(simpleElements.length).toBeGreaterThan(0);
  });

  it('should handle empty cards array', async () => {
    fixture.componentRef.setInput('cards', []);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();
    await fixture.whenStable();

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

  it('should render multiple cards in list view', async () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const listElements = fixture.nativeElement.querySelectorAll('.list-view');
    expect(listElements.length).toBe(mockCards.length);
  });

  it('should handle viewMode being undefined', async () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(() => {
      fixture.detectChanges();
    }).not.toThrow();
  });

  it('should display card data correctly in list view', async () => {
    fixture.componentRef.setInput('cards', [mockCards[0]]);
    fixture.componentRef.setInput('viewMode', 'list');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const listElement = fixture.nativeElement.querySelector('.list-view');
    expect(listElement).toBeTruthy();
    expect(listElement.textContent).toContain(mockCards[0].name);
  });

  it('should switch between enhanced and simple cards when showEnhancedCards changes', async () => {
    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.componentRef.setInput('showEnhancedCards', false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    let simpleElements = fixture.nativeElement.querySelectorAll('.card-simple');
    expect(simpleElements.length).toBeGreaterThan(0);

    fixture.componentRef.setInput('showEnhancedCards', true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const enhancedElements = fixture.nativeElement.querySelectorAll('.enhanced-card');
    simpleElements = fixture.nativeElement.querySelectorAll('.card-simple');
    expect(enhancedElements.length).toBeGreaterThan(0);
    expect(simpleElements.length).toBe(0);
  });

  it('should emit multiple events for the same card', async () => {
    const clickSpy = jest.spyOn(fixture.componentInstance.cardClicked, 'emit');
    const loadSpy = jest.spyOn(fixture.componentInstance.imageLoaded, 'emit');
    const errorSpy = jest.spyOn(fixture.componentInstance.imageError, 'emit');

    fixture.componentRef.setInput('cards', mockCards);
    fixture.componentRef.setInput('viewMode', 'grid');
    fixture.detectChanges();
    await fixture.whenStable();

    const cardElement = fixture.nativeElement.querySelector('.card-details');
    if (cardElement) {
      cardElement.click();
      expect(clickSpy).toHaveBeenCalledWith(mockCards[0]);
    }

    const imageElement = fixture.nativeElement.querySelector('img');
    if (imageElement) {
      imageElement.dispatchEvent(new Event('load'));
      expect(loadSpy).toHaveBeenCalledWith(mockCards[0]);
    }
    if (imageElement) {
      imageElement.dispatchEvent(new Event('error'));
      expect(errorSpy).toHaveBeenCalledWith(mockCards[0]);
    }
  });

  describe('formatDate', () => {
    it('should format a valid date string using the browser locale', () => {
      const date = '2024-07-29T10:00:00Z';
      // Note: The exact output depends on the test runner's locale.
      // It's often better to mock navigator.language for predictable results.
      const formattedDate = component.formatDate(date);
      expect(formattedDate).toContain('Jul');
      expect(formattedDate).toContain('29');
      expect(formattedDate).toContain('2024');
    });

    it('should return "N/A" for a null or undefined date', () => {
      expect(component.formatDate(null)).toBe('N/A');
      expect(component.formatDate(undefined)).toBe('N/A');
    });
  });
});
