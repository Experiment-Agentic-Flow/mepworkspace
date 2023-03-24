import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestManufacturerCellTemplateComponent } from './request-manufacturer-cell-template.component';

describe('RequestManufacturerCellTemplateComponent', () => {
  let component: RequestManufacturerCellTemplateComponent;
  let fixture: ComponentFixture<RequestManufacturerCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestManufacturerCellTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RequestManufacturerCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
