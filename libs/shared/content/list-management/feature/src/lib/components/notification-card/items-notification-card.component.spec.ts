import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemsNotificationCardComponent } from './items-notification-card.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('ItemsNotificationCardComponent', () => {
  let component: ItemsNotificationCardComponent;
  let fixture: ComponentFixture<ItemsNotificationCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ItemsNotificationCardComponent],
      schemas: [NO_ERRORS_SCHEMA],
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
});
