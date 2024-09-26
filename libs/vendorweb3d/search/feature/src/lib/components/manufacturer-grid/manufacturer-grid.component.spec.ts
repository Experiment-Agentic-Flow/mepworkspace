import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManufacturerGridComponent } from './manufacturer-grid.component';

describe('ManufacturerGridComponent', () => {
  let component: ManufacturerGridComponent;
  let fixture: ComponentFixture<ManufacturerGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManufacturerGridComponent],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(ManufacturerGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
