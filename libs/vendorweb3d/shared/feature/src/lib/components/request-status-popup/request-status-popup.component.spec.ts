import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestStatusPopupComponent } from './request-status-popup.component';

describe('RequestStatusPopupComponent', () => {
  let component: RequestStatusPopupComponent;
  let fixture: ComponentFixture<RequestStatusPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RequestStatusPopupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RequestStatusPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
