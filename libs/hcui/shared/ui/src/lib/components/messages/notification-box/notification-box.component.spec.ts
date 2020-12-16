import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NotificationBoxComponent } from './notification-box.component';

fdescribe('NotificationBoxComponent', () => {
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

  it('should display the configured title', () => {

    const fixture = TestBed.createComponent(NotificationBoxComponent);
      fixture.componentInstance.title = 'Title Text';
      fixture.detectChanges();

    const titleElement = fixture.debugElement.query(By.css('.notification-title')).nativeElement;
    expect(titleElement.innerText).toEqual('Title Text');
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

  describe('Notification Type', () => {
    [
      { type: 'info', expectedClass: '.box-stripe-info'},
      { type: 'warning', expectedClass: '.box-stripe-warn' },
      { type: 'error', expectedClass: '.box-stripe-error' }
    ]
    .forEach(testCase => {
      it(`should style the notification stripe for the notification type '${testCase.type}'`, ()=> {
        const fixture: ComponentFixture<NotificationBoxComponent> = TestBed.createComponent(NotificationBoxComponent);
        fixture.componentInstance.notificationType = <any>testCase.type;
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
        fixture.componentInstance.notificationType = <any>testCase.type;
        fixture.detectChanges();
    
        const heading = fixture.debugElement.query(By.css(testCase.expectedClass)).nativeElement;
        expect(heading).toBeTruthy();
      });
    });
  });

  
});