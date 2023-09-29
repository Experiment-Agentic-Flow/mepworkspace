import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddBomPopupComponent } from './add-bom-popup.component';

describe('AddBomPopupComponent', () => {
  let component: AddBomPopupComponent;
  let fixture: ComponentFixture<AddBomPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddBomPopupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AddBomPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
