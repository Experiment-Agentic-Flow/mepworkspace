import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotesAndOrdersListGridComponent } from './quotes-and-orders-list-grid.component';

describe('QuotesAndOrdersListGridComponent', () => {
  let component: QuotesAndOrdersListGridComponent;
  let fixture: ComponentFixture<QuotesAndOrdersListGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QuotesAndOrdersListGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuotesAndOrdersListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
