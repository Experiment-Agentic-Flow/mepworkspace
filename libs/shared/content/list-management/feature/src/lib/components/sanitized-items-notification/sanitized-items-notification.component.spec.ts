import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SanitizedItemsNotificationComponent } from './sanitized-items-notification.component';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { MockService } from 'ng-mocks';
import { ContextFacade } from '@hcworkspace/shared/content/list-management/data-access';

describe('SanitizedItemsNotificationComponent', () => {
  let component: SanitizedItemsNotificationComponent;
  let fixture: ComponentFixture<SanitizedItemsNotificationComponent>;

  beforeEach(() => {
    const contextFacade = MockService(ContextFacade);
    TestBed.configureTestingModule({
      declarations: [SanitizedItemsNotificationComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        {
          provide: ContextFacade,
          useFactory: () => contextFacade,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(SanitizedItemsNotificationComponent);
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
      jest.spyOn(component.viewClicked, 'emit');

      component.onViewClicked();

      expect(component.viewClicked.emit).toHaveBeenCalled();
    });
  });

  describe('Accept All Sanitized Items', () => {
    it('should send an action when accepting all sanitized items', () => {
      initializeComponent();
      jest.spyOn(component.acceptAllClicked, 'emit');

      component.onAcceptAllClicked();

      expect(component.acceptAllClicked.emit).toHaveBeenCalled();
    });
  });
});
