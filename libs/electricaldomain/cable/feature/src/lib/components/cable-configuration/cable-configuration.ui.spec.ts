import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableConfigurationUi } from './cable-configuration.ui';

describe('CableConfigurationUi', () => {
  let component: CableConfigurationUi;
  let fixture: ComponentFixture<CableConfigurationUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableConfigurationUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableConfigurationUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
