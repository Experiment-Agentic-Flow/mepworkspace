import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemsNotificationCardComponent } from './items-notification-card.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MockService } from 'ng-mocks';
import { ContextFacade } from '@hcworkspace/shared/content/list-management/data-access';

describe('ItemsNotificationCardComponent', () => {
  let component: ItemsNotificationCardComponent;
  let fixture: ComponentFixture<ItemsNotificationCardComponent>;

  beforeEach(() => {
    const contextFacade = MockService(ContextFacade);
    TestBed.configureTestingModule({
      declarations: [ItemsNotificationCardComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        {
          provide: ContextFacade,
          useFactory: () => contextFacade,
        },
      ],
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
      initializeComponent();
      jest.spyOn(component.viewSanitizedItemsClicked, 'emit');

      component.onViewSanitizedItemsClicked();

      expect(component.viewSanitizedItemsClicked.emit).toHaveBeenCalled();
    });
  });
});
