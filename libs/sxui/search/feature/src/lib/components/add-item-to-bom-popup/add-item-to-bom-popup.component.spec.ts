import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddItemToBomPopupComponent } from './add-item-to-bom-popup.component';

describe('AddItemToBomDialogComponent', () => {
  let component: AddItemToBomPopupComponent;
  let fixture: ComponentFixture<AddItemToBomPopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddItemToBomPopupComponent],
    });
    fixture = TestBed.createComponent(AddItemToBomPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
