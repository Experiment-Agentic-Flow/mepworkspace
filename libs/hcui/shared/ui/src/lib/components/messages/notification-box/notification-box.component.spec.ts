import { Component } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NotificationBoxComponent } from './notification-box.component';

@Component({
  template: `<mep-notification-box>
    <ng-template #notificationActions> <div class="notification-actions"></div> </ng-template>
  </mep-notification-box>`,
})
class WrapperComponent {}

describe('NotificationBoxComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [WrapperComponent, NotificationBoxComponent],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    expect(fixture.componentInstance).toBeDefined();
  });

  it('should display the configured heading', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationBox = fixture.debugElement.query(By.directive(NotificationBoxComponent))
      .componentInstance as NotificationBoxComponent;
    notificationBox.heading = 'Header Text';
    fixture.detectChanges();

    const headingElement = fixture.debugElement.query(By.css('.notification-heading')).nativeElement;
    expect(headingElement.innerText).toEqual('Header Text');
  });

  it('should display the configured message', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationBox = fixture.debugElement.query(By.directive(NotificationBoxComponent))
      .componentInstance as NotificationBoxComponent;
    notificationBox.message = 'Message Text';
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.notification-message')).nativeElement;
    expect(messageElement.innerText).toEqual('Message Text');
  });

  it('should hide the notification when visible is set to false', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationBox = fixture.debugElement.query(By.directive(NotificationBoxComponent))
      .componentInstance as NotificationBoxComponent;
    notificationBox.visible = false;
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.notification-box'));
    expect(messageElement).toBeFalsy();
  });

  it('should show the notification when visible is set to true', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    const notificationBox = fixture.debugElement.query(By.directive(NotificationBoxComponent))
      .componentInstance as NotificationBoxComponent;
    notificationBox.visible = true;
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.notification-box')).nativeElement;
    expect(messageElement).toBeTruthy();
  });

  it('should show the action panel in the footer of notification box', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    
    const notificationBoxFooter = fixture.debugElement.query(By.directive(NotificationBoxComponent)).query(By.css('.notification-footer')).nativeElement as HTMLDivElement;
    const notificationActions = notificationBoxFooter.querySelectorAll('.notification-actions');

    expect(notificationBoxFooter.children.length).toEqual(1);
    expect(notificationActions.length).toEqual(1);
  });

  it('should show the default action panel in the footer of notification box if notfication actions not provided', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    
    const notificationBox = fixture.debugElement.query(By.directive(NotificationBoxComponent));
    (notificationBox.componentInstance as NotificationBoxComponent).notificationActions = undefined;
    fixture.detectChanges();

    const notificationBoxFooter = notificationBox.query(By.css('.notification-footer')).nativeElement as HTMLDivElement;

    expect(notificationBoxFooter.children.length).toEqual(0);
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

        const notificationBox = fixture.debugElement.query(By.directive(NotificationBoxComponent))
          .componentInstance as NotificationBoxComponent;
        notificationBox.boxType = <any>testCase.type;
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

        const notificationBox = fixture.debugElement.query(By.directive(NotificationBoxComponent))
          .componentInstance as NotificationBoxComponent;
        notificationBox.boxType = <any>testCase.type;
        fixture.detectChanges();

        const heading = fixture.debugElement.query(By.css(testCase.expectedClass)).nativeElement;
        expect(heading).toBeTruthy();
      });
    });
  });
});
