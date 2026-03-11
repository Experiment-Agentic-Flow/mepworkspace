import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditSupplyComponent } from './bulkedit-supply.component';

describe('BulkEditSupplyComponent', () => {
  let component: BulkEditSupplyComponent;
  let fixture: ComponentFixture<BulkEditSupplyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkEditSupplyComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditSupplyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
