import { Component, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync, ComponentFixture } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { DateTimeCellTemplateComponent } from './date-time-cell-template.component';
import { DatePipe } from '@angular/common';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="lastProcessed" cellTemplate="dateTimeCellTemplate"></dxi-data-grid-column>
    <mep-date-time-cell-template></mep-date-time-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class DateWrapperComponent {
  dataSource = [{ lastProcessed: '2024-03-20T10:30:00' }, { lastProcessed: null }];
}

describe('DateTimeCellTemplate', () => {
  let fixture: ComponentFixture<DateWrapperComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [DateWrapperComponent, DateTimeCellTemplateComponent],
      providers: [DatePipe],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(DateWrapperComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should format the date correctly with a Z suffix', fakeAsync(() => {
    fixture = TestBed.createComponent(DateWrapperComponent);
    fixture.detectChanges();
    tick(500);

    const cellTemplates = fixture.debugElement.nativeElement.querySelectorAll('.dx-template-wrapper');
    const dateSpan = cellTemplates[0].querySelector('.truncate-text') as HTMLElement;

    const content = dateSpan.textContent?.trim();

    expect(content).toContain('03/20/2024');
    expect(content).toMatch(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/);
  }));

  it('should display N/A when the value is null or undefined', fakeAsync(() => {
    fixture = TestBed.createComponent(DateWrapperComponent);
    fixture.detectChanges();
    tick(500);

    const cellTemplates = fixture.debugElement.nativeElement.querySelectorAll('.dx-template-wrapper');
    const naSpan = cellTemplates[1].querySelector('.truncate-text') as HTMLElement;

    expect(naSpan.textContent?.trim()).toEqual('N/A');
  }));

  it('should apply the truncate-text class for styling', fakeAsync(() => {
    fixture = TestBed.createComponent(DateWrapperComponent);
    fixture.detectChanges();
    tick(500);

    const span = fixture.debugElement.nativeElement.querySelector('.truncate-text');
    expect(span).not.toBeNull();
    expect(span.classList.contains('truncate-text')).toBe(true);
  }));
});
