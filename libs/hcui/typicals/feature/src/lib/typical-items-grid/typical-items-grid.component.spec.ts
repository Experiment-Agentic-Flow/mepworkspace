import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalItemsGridComponent } from './typical-items-grid.component';

describe('TypicalItemsGridComponent', () => {
  let component: TypicalItemsGridComponent;
  let fixture: ComponentFixture<TypicalItemsGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypicalItemsGridComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TypicalItemsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
