import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { QuotesAndOrdersDetailsComponent } from './quotes-and-orders-details.component';

describe('QuotesAndOrdersDetailComponent', () => {
  let component: QuotesAndOrdersDetailsComponent;
  let fixture: ComponentFixture<QuotesAndOrdersDetailsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [QuotesAndOrdersDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
