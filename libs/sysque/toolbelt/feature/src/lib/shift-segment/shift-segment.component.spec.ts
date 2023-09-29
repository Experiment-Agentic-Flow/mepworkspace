import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShiftSegmentComponent } from './shift-segment.component';
import { DxButtonComponent, DxButtonModule } from 'devextreme-angular';

describe('ShiftSegmentComponent', () => {
  let component: ShiftSegmentComponent;
  let fixture: ComponentFixture<ShiftSegmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShiftSegmentComponent],
      imports: [DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ShiftSegmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
