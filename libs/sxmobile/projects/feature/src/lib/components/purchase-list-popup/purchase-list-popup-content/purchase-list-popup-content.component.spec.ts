import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PurchaseListPopupContentComponent } from './purchase-list-popup-content.component';

describe('PurchaseListPopupContentComponent', () => {
  let component: PurchaseListPopupContentComponent;
  let fixture: ComponentFixture<PurchaseListPopupContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseListPopupContentComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PurchaseListPopupContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
