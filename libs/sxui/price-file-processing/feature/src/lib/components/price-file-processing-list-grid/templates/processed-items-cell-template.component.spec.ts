import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProcessedItemsTemplateComponent } from './processed-items-cell-template.component';

describe('PriceRequestListGridComponent', () => {
  let component: ProcessedItemsTemplateComponent;
  let fixture: ComponentFixture<ProcessedItemsTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProcessedItemsTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProcessedItemsTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
