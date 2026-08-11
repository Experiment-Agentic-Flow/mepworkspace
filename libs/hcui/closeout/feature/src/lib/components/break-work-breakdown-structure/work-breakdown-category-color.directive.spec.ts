import { CommonModule } from '@angular/common';
import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WorkBreakdownCategoryColorDirective } from './work-breakdown-category-color.directive';

@Component({
  template: `
    <div
      class="left-border"
      mepWorkBreakdownCategoryColor
      [workBreakdownTrees]="workBreakdownTrees"
      [selectedBreakdown]="selectedBreakdown"
    ></div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  workBreakdownTrees = [
    <WorkBreakdownTree>{
      id: 'id1',
      name: 'Work Breakdown',
    },
    <WorkBreakdownTree>{
      id: 'id2',
      name: 'WorkBreakdown2',
      color: 'green',
    },
  ];
  selectedBreakdown = 'WorkBreakdown2';
}

describe('WorkBreakdownCategoryColorDirective', () => {
  let fixture: ComponentFixture<WrapperComponent>;
  let component: WrapperComponent;
  let directiveEl;
  let directive;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [WrapperComponent, WorkBreakdownCategoryColorDirective],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;

    directiveEl = fixture.debugElement.query(By.directive(WorkBreakdownCategoryColorDirective));
    directive = directiveEl.injector.get(WorkBreakdownCategoryColorDirective);
  });

  it('should create', () => {
    fixture.detectChanges();
    const subject = fixture.debugElement.queryAllNodes(By.directive(WorkBreakdownCategoryColorDirective))[0];
    expect(subject).toBeTruthy();
  });

  it('should set backgourdcolor based on selectedBreakdown', () => {
    directive.workBreakdownTrees = [
      <WorkBreakdownTree>{
        id: 'id2',
        name: 'WorkBreakdown2',
        color: 'green',
      },
    ];
    directive.selectedBreakdown = 'WorkBreakdown2';
    directive.elRef = directive.elRef || {};
    directive.elRef.nativeElement = {
      style: {},
    };

    directive.ngOnChanges();

    expect(directive.elRef.nativeElement.style.backgroundColor).toEqual('green');
  });
});
