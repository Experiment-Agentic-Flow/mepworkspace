import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ManufacturerGridComponent } from './manufacturer-grid.component';

describe('ManufacturerGridComponent', () => {
  let component: ManufacturerGridComponent;
  let fixture: ComponentFixture<ManufacturerGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManufacturerGridComponent],
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManufacturerGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
