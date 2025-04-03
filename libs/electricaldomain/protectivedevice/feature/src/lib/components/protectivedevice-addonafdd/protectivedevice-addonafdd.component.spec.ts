import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProtectivedeviceAddonafddComponent } from './protectivedevice-addonafdd.component';

describe('ProtectivedeviceAddonafddComponent', () => {
  let component: ProtectivedeviceAddonafddComponent;
  let fixture: ComponentFixture<ProtectivedeviceAddonafddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceAddonafddComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceAddonafddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
