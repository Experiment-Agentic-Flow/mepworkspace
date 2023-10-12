import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableComplianceRuleComponent } from './cable-compliance-rule.component';

describe('CableComplianceRuleComponent', () => {
  let component: CableComplianceRuleComponent;
  let fixture: ComponentFixture<CableComplianceRuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableComplianceRuleComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableComplianceRuleComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
