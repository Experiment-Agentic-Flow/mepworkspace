import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DuplicateEstimateComponent } from './duplicate-estimate.component';

describe('DuplicateEstimateComponent', () => {
  let component: DuplicateEstimateComponent;
  let fixture: ComponentFixture<DuplicateEstimateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DuplicateEstimateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DuplicateEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isPopUpVisibleon false and emit false when closePopUp() is called', () => {
    const fixture = TestBed.createComponent(DuplicateEstimateComponent);
    const component = fixture.componentInstance;
    component.isPopUpVisible = true;
    fixture.detectChanges();
    spyOn(component.close, 'emit');

    component.closePopUp();

    expect(component.close.emit).toHaveBeenCalledWith(false);
    expect(component.isPopUpVisible).toBeFalse();
  });
});
