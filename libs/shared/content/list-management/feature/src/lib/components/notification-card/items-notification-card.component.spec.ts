import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemsNotificationCardComponent } from './items-notification-card.component';
import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { MockService } from 'ng-mocks';
import { ContentListManagementFacade } from '@hcworkspace/shared/content/list-management/data-access';

describe('ItemsNotificationCardComponent', () => {
  let component: ItemsNotificationCardComponent;
  let fixture: ComponentFixture<ItemsNotificationCardComponent>;

  beforeEach(() => {
    const contentListManagementFacade = MockService(ContentListManagementFacade, {
      showSanitizedContentSignal: signal(false),
    });
    TestBed.configureTestingModule({
      declarations: [ItemsNotificationCardComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [{ provide: ContentListManagementFacade, useFactory: () => contentListManagementFacade }],
    }).compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(ItemsNotificationCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initializeComponent();
    expect(component).toBeTruthy();
  });

  describe('sanitizedItemsCount', () => {
    it('should return the number of sanitized items', () => {
      initializeComponent();
      fixture.componentRef.setInput('numberOfSanitizedItems', 5);

      const result = component.sanitizedItemsCount;

      expect(result).toEqual(5);
    });
  });

  describe('View Sanitized Item', () => {
    it('should send an action when sanitization filter is applied', () => {
      const contentListManagementFacade = TestBed.inject(ContentListManagementFacade);
      jest.spyOn(contentListManagementFacade, 'showSanitizedContent');
      initializeComponent();
      
      component.onViewSanitizedItemsClicked();

      expect(contentListManagementFacade.showSanitizedContent).toHaveBeenCalled();
    });
  });
});
