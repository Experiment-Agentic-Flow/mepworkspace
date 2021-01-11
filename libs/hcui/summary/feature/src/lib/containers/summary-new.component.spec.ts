import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryToolbarComponent } from '../components/summary-toolbar/summary-toolbar.component';
import { SummaryNewComponent } from './summary-new.component';

describe('SummaryNewComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryNewComponent, MockComponent(SummaryGridComponent), MockComponent(SummaryToolbarComponent)],
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the summary grid component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();
    
    const summaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent));
    expect(summaryGrid).toBeTruthy();
  });

  it('should set columnGroupingDataFields when onGroupingIdsChanged() is fired', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    const ids = ['id-1', 'id-2'];
    component.onGroupingIdsChanged(ids);
    
    expect(component.columnGroupingDataFields).toEqual(ids);
  });
});
