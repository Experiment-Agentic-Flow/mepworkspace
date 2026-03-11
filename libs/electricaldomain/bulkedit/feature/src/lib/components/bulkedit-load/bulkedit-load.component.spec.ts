import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditLoadComponent } from './bulkedit-load.component';

describe('BulkEditLoadComponent', () => {
  let component: BulkEditLoadComponent;
  let fixture: ComponentFixture<BulkEditLoadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkEditLoadComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditLoadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
