import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueTooltipComponent } from './sysque-tooltip.component';

describe('SysqueTooltipComponent', () => {
  let component: SysqueTooltipComponent;
  let fixture: ComponentFixture<SysqueTooltipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueTooltipComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueTooltipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize tooltipItems', () => {
    expect(component.tooltipItems).toBeDefined();
    expect(component.tooltipItems.length).toBe(12);
  });
});