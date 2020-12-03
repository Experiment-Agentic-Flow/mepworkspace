import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryNewComponent } from './summary-new.component';

describe('SummaryNewComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SummaryNewComponent, MockComponent(SummaryGridComponent) ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the summary grid component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    const summaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent));
    expect(summaryGrid).toBeTruthy();
  });
});
