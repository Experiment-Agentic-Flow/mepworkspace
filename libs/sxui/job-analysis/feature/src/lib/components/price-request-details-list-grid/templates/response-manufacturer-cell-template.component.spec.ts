import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResponseManufacturerCellTemplateComponent } from './response-manufacturer-cell-template.component';

describe('ResponseManufacturerCellTemplateComponent', () => {
  let component: ResponseManufacturerCellTemplateComponent;
  let fixture: ComponentFixture<ResponseManufacturerCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResponseManufacturerCellTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ResponseManufacturerCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
