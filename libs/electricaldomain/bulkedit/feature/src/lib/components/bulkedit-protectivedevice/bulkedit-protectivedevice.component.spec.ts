import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditProtectiveDeviceComponent } from './bulkedit-protectivedevice.component';

describe('BulkEditProtectiveDeviceComponent', () => {
  let component: BulkEditProtectiveDeviceComponent;
  let fixture: ComponentFixture<BulkEditProtectiveDeviceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkEditProtectiveDeviceComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
