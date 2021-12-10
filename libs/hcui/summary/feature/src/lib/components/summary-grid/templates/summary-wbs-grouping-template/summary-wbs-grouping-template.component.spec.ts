import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SummaryWbsGroupingTemplateComponent } from './summary-wbs-grouping-template.component';


describe('SummaryWbsGroupingTemplateComponent', () => {
  let component: SummaryWbsGroupingTemplateComponent;
  let fixture: ComponentFixture<SummaryWbsGroupingTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SummaryWbsGroupingTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SummaryWbsGroupingTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
