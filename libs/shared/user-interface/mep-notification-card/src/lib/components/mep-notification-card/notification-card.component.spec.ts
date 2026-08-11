import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NotificationCardComponent } from './notification-card.component';

@Component({
  template: `<mep-notification-card>
    <ng-template #notificationActions> <div class="notification-actions"></div> </ng-template>
  </mep-notification-card>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {}

describe('NotificationCardComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [WrapperComponent, NotificationCardComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    expect(fixture.componentInstance).toBeDefined();
  });

  it('should display the configured heading', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationCard = fixture.debugElement.query(By.directive(NotificationCardComponent))
      .componentInstance as NotificationCardComponent;
    notificationCard.heading = 'Header Text';
    fixture.detectChanges();

    const headingElement = fixture.debugElement.query(By.css('.notification-heading')).nativeElement;
    expect(headingElement.textContent.trim()).toEqual('Header Text');
  });

  it('should display the configured message', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationCard = fixture.debugElement.query(By.directive(NotificationCardComponent))
      .componentInstance as NotificationCardComponent;
    notificationCard.message = 'Message Text';
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.notification-message')).nativeElement;
    expect(messageElement.textContent.trim()).toEqual('Message Text');
  });

  it('should hide the notification when visible is set to false', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationCard = fixture.debugElement.query(By.directive(NotificationCardComponent))
      .componentInstance as NotificationCardComponent;
    notificationCard.visible = false;
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.notification-box'));
    expect(messageElement).toBeFalsy();
  });

  it('should show the notification when visible is set to true', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationCard = fixture.debugElement.query(By.directive(NotificationCardComponent))
      .componentInstance as NotificationCardComponent;
    notificationCard.visible = true;
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.notification-box')).nativeElement;
    expect(messageElement).toBeTruthy();
  });

  it('should show the action panel in the footer of notification box', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationCardFooter = fixture.debugElement
      .query(By.directive(NotificationCardComponent))
      .query(By.css('.notification-footer')).nativeElement as HTMLDivElement;
    const notificationActions = notificationCardFooter.querySelectorAll('.notification-actions');

    expect(notificationCardFooter.children.length).toEqual(1);
    expect(notificationActions.length).toEqual(1);
  });

  it('should show the default action panel in the footer of notification box if notification actions not provided', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationCard = fixture.debugElement.query(By.directive(NotificationCardComponent));
    (notificationCard.componentInstance as NotificationCardComponent).notificationActions = undefined;
    fixture.detectChanges();

    const notificationCardFooter = notificationCard.query(By.css('.notification-footer'))
      .nativeElement as HTMLDivElement;

    expect(notificationCardFooter.children.length).toEqual(0);
  });

  describe('Notification Type', () => {
    [
      { type: 'info', expectedClass: '.stripe-info' },
      { type: 'warning', expectedClass: '.stripe-warn' },
      { type: 'error', expectedClass: '.stripe-error' },
    ].forEach((testCase) => {
      it(`should style the notification stripe for the notification type '${testCase.type}'`, () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        fixture.detectChanges();

        const notificationCard = fixture.debugElement.query(By.directive(NotificationCardComponent))
          .componentInstance as NotificationCardComponent;
        notificationCard.cardType = <any>testCase.type;
        fixture.detectChanges();

        const boxStripe = fixture.debugElement.query(By.css(testCase.expectedClass));
        expect(boxStripe).toBeTruthy();
      });
    });

    [
      { type: 'info', expectedClass: '.heading-info' },
      { type: 'warning', expectedClass: '.heading-warn' },
      { type: 'error', expectedClass: '.heading-error' },
    ].forEach((testCase) => {
      it(`should style the notification heading for the notification type'${testCase.type}'`, () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        fixture.detectChanges();

        const notificationCard = fixture.debugElement.query(By.directive(NotificationCardComponent))
          .componentInstance as NotificationCardComponent;
        notificationCard.cardType = <any>testCase.type;
        fixture.detectChanges();

        const heading = fixture.debugElement.query(By.css(testCase.expectedClass)).nativeElement;
        expect(heading).toBeTruthy();
      });
    });
  });
});
