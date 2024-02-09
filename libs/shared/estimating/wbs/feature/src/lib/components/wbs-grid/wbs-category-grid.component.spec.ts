import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsCategoryGridComponent } from './wbs-category-grid.component';

describe('WbsGridComponent', () => {
  let component: WbsCategoryGridComponent;
  let fixture: ComponentFixture<WbsCategoryGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsCategoryGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WbsCategoryGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
