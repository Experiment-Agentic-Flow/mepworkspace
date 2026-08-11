import { Component, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { Pipe, PipeTransform } from '@angular/core';
import { Activity } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { DateCellTemplateComponent } from './date-cell-template.component';

@Pipe({ name: 'date' })
class MockDatePipe implements PipeTransform {
  transform(): string {
    return 'Converted Date';
  }
}

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="date" caption="Date" cellTemplate="dateTemplate"></dxi-data-grid-column>
    <mep-date-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-date-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      actionDateTimeUtc: '2024-01-01T00:00:00Z',
    } as Activity,
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('DateCellTemplate', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, MockDatePipe],
      declarations: [WrapperComponent, DateCellTemplateComponent],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for DATE cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('date');
  }));

  it('should display the right date label based on the provided date', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const viewBranchConfig = cellTemplate.querySelector('span') as any;
    expect(viewBranchConfig.textContent).toEqual('Converted Date');
  }));
});
