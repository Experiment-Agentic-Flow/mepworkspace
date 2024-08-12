import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableProtectionComponent } from './cable-protection.component';

describe('CableProtectionComponent', () => {
  let component: CableProtectionComponent;
  let fixture: ComponentFixture<CableProtectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableProtectionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableProtectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
