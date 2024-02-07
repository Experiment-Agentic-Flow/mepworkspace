import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsGridComponent } from './wbs-grid.component';

describe('WbsGridComponent', () => {
  let component: WbsGridComponent;
  let fixture: ComponentFixture<WbsGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WbsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
