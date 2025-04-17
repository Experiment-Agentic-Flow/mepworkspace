import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TimeFormattedTooltipCellTemplateComponent } from './time-formatted-tooltip-cell-template.component';

describe('TimeFormattedTooltipCellTemplateComponent', () => {
  let component: TimeFormattedTooltipCellTemplateComponent;
  let fixture: ComponentFixture<TimeFormattedTooltipCellTemplateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TimeFormattedTooltipCellTemplateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TimeFormattedTooltipCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
