import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableComplianceRuleUi } from './cable-compliance-rule.ui';

describe('CableComplianceRuleUi', () => {
  let component: CableComplianceRuleUi;
  let fixture: ComponentFixture<CableComplianceRuleUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableComplianceRuleUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableComplianceRuleUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
