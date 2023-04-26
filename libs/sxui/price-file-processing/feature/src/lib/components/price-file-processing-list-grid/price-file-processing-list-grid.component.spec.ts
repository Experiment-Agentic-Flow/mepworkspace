import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PriceFileProcessingListGridComponent } from './price-file-processing-list-grid.component';

describe('PriceFileProcessingListGridComponent', () => {
  let component: PriceFileProcessingListGridComponent;
  let fixture: ComponentFixture<PriceFileProcessingListGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PriceFileProcessingListGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PriceFileProcessingListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
