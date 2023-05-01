import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PriceFileProcessingStatusCellTemplateComponent } from './price-file-processing-status-cell-template.component';

describe('PriceFileProcessingStatusCellTemplateComponent', () => {
  let component: PriceFileProcessingStatusCellTemplateComponent;
  let fixture: ComponentFixture<PriceFileProcessingStatusCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PriceFileProcessingStatusCellTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PriceFileProcessingStatusCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
