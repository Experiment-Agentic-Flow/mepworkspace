import { HttpResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { SubscriptionModel } from '../../../../../src/app/models/subscription-model';
import { StateService } from '../../../../../src/app/services/state.service';
import { SubscriptionsService } from '../../../../../src/app/services/subscriptions.service';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';
import { MockSubscriptionService } from '../../../../../src/testing/mocks/mock-subscription.service';
import { SubscriptionsComponent } from './subscriptions.component';

describe('SubscriptionsComponent', () => {
  let component: SubscriptionsComponent;
  let fixture: ComponentFixture<SubscriptionsComponent>;
  let compiled: any;

  const testSubscriptionModel = {
    userId: '1',
    appId: '1',
    notificationId: '1',
    isSubscribed: true,
    frequency: 'daily',
    notificationName: 'test'
  } as SubscriptionModel;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      declarations: [SubscriptionsComponent],
      imports: [FormsModule],
      providers: [
        { provide: SubscriptionsService, useClass: MockSubscriptionService },
        { provide: StateService, useClass: MockStateService }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubscriptionsComponent);
    component = fixture.componentInstance;
    compiled = fixture.debugElement.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a close event when the top close button is clicked', () => {
    spyOn(component.closeEvent, 'emit');
    const button = compiled.querySelector('#closeButtonTop');
    button.click();

    expect(component.closeEvent.emit).toHaveBeenCalled();
  });

  it('should emit a close event when the bottom close button is clicked', () => {
    spyOn(component.closeEvent, 'emit');
    const button = compiled.querySelector('#closeButtonBottom');
    button.click();

    expect(component.closeEvent.emit).toHaveBeenCalled();
  });

  it('should set subscriptions on init', async () => {
    component.subscriptionsService.getSubscriptions = () => Promise.resolve([testSubscriptionModel]);

    await component.ngOnInit();
    fixture.detectChanges();

    expect(component.subscriptions).toEqual([testSubscriptionModel]);
  });

  it('should call setSubscriptions with the updated subscriptions after saving', async () => {
    component.subscriptionsService.getSubscriptions = () => Promise.resolve([testSubscriptionModel]);
    spyOn(component.subscriptionsService, 'setSubscriptions').and.returnValue(of(new HttpResponse()));
    spyOn(component.closeEvent, 'emit');

    await component.ngOnInit();
    fixture.detectChanges();
    const checkbox = compiled.querySelector('input');
    const saveButton = compiled.querySelector('.btn-primary');
    checkbox.click();
    saveButton.click();

    const expected = testSubscriptionModel;
    expected.isSubscribed = !expected.isSubscribed;

    expect(component.subscriptionsService.setSubscriptions).toHaveBeenCalledWith([expected], 'MANUFACTURER');
    expect(component.closeEvent.emit).toHaveBeenCalled();
  });

  it('should set isBusy to null if get subscriptions gives an error', async () => {
    component.subscriptionsService.getSubscriptions = () => Promise.reject();
    await component.ngOnInit();
    fixture.detectChanges();

    expect(component.busyMessage).toEqual(null);
  });
});
