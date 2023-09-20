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
});
