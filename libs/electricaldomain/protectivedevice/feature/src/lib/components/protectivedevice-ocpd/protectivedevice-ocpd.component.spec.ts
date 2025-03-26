import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProtectivedeviceOcpdComponent } from './protectivedevice-ocpd.component';

describe('ProtectivedeviceOcpdComponent', () => {
  let component: ProtectivedeviceOcpdComponent;
  let fixture: ComponentFixture<ProtectivedeviceOcpdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceOcpdComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceOcpdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
