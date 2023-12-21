import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableInstallationMethodUi } from './cable-installation-method.ui';

describe('CableInstallationMethodUi', () => {
  let component: CableInstallationMethodUi;
  let fixture: ComponentFixture<CableInstallationMethodUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableInstallationMethodUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableInstallationMethodUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
