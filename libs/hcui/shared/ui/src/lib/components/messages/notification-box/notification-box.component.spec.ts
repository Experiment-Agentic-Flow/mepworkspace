import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NotificationBoxComponent } from './notification-box.component';

describe('NotificationBoxComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [],
      declarations: [NotificationBoxComponent],
    })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(NotificationBoxComponent);
    expect(fixture.componentInstance).toBeDefined();
  })

  it('should display the configured heading', () => {

    const fixture = TestBed.createComponent(NotificationBoxComponent);
      fixture.componentInstance.heading = 'Header Text';
      fixture.detectChanges();

    const headingElement = fixture.debugElement.query(By.css('.notification-heading')).nativeElement;
    expect(headingElement.innerText).toEqual('Header Text');
  });

  it('should display the configured message', () => {

    const fixture = TestBed.createComponent(NotificationBoxComponent);
      fixture.componentInstance.message = 'Message Text';
      fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.notification-message')).nativeElement;
    expect(messageElement.innerText).toEqual('Message Text');
  });

  it('should hide the notification when visible is set to false', () => {
    const fixture = TestBed.createComponent(NotificationBoxComponent);
      fixture.componentInstance.visible = false;
      fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.notification-box'));
    expect(messageElement).toBeFalsy();
  });

  it('should show the notification when visible is set to true', () => {
    const fixture = TestBed.createComponent(NotificationBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.notification-box')).nativeElement;
    expect(messageElement).toBeTruthy();
  });

  describe('Notification Type', () => {
    [
      { type: 'info', expectedClass: '.stripe-info'},
      { type: 'warning', expectedClass: '.stripe-warn' },
      { type: 'error', expectedClass: '.stripe-error' }
    ]
    .forEach(testCase => {
      it(`should style the notification stripe for the notification type '${testCase.type}'`, ()=> {
        const fixture: ComponentFixture<NotificationBoxComponent> = TestBed.createComponent(NotificationBoxComponent);
        fixture.componentInstance.boxType = <any>testCase.type;
        fixture.detectChanges();
    
        const boxStripe = fixture.debugElement.query(By.css(testCase.expectedClass));
        expect(boxStripe).toBeTruthy();
      });
    });

    [
      { type: 'info', expectedClass: '.heading-info'},
      { type: 'warning', expectedClass: '.heading-warn' },
      { type: 'error', expectedClass: '.heading-error' }
    ]
    .forEach(testCase => {
      it(`should style the notification heading for the notification type'${testCase.type}'`, ()=> {
        const fixture: ComponentFixture<NotificationBoxComponent> = TestBed.createComponent(NotificationBoxComponent);
        fixture.componentInstance.boxType = <any>testCase.type;
        fixture.detectChanges();
    
        const heading = fixture.debugElement.query(By.css(testCase.expectedClass)).nativeElement;
        expect(heading).toBeTruthy();
      });
    });
  });
});