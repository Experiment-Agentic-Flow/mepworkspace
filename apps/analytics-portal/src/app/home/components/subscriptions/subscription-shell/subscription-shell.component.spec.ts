import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StateService } from '../../../../../../src/app/services/state.service';
import { SubscriptionsService } from '../../../../../../src/app/services/subscriptions.service';
import { MockStateService } from '../../../../../../src/testing/mocks/mock-state.service';
import { MockSubscriptionService } from '../../../../../../src/testing/mocks/mock-subscription.service';
import { SubscriptionsComponent } from '../subscriptions.component';
import { SubscriptionShellComponent } from './subscription-shell.component';

describe('SubscriptionShellComponent', () => {
  let component: SubscriptionShellComponent;
  let fixture: ComponentFixture<SubscriptionShellComponent>;
  const mockSubscriptionService = new MockSubscriptionService();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SubscriptionShellComponent, SubscriptionsComponent],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: SubscriptionsService, useClass: MockSubscriptionService },
      ],
    }).compileComponents();

    TestBed.overrideProvider(SubscriptionsService, { useValue: mockSubscriptionService });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubscriptionShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
