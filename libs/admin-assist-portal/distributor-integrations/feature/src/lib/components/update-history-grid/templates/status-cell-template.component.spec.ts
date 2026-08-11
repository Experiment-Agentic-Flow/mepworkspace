import { Component, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { StatusCellTemplateComponent } from './status-cell-template.component';
import { Pipe, PipeTransform } from '@angular/core';
import { Activity } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';

@Pipe({ name: 'integrationStatusBadge' })
class MockIntegrationStatusBadgePipe implements PipeTransform {
  transform(): string {
    return 'Fake Status Badge';
  }
}

@Pipe({ name: 'workflow' })
class MockWorkflowPipe implements PipeTransform {
  transform(): string {
    return 'Transition Status';
  }
}

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="status" caption="Status" cellTemplate="statusTemplate"></dxi-data-grid-column>
    <mep-status-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-status-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      integrationStatus: 'Active',
    } as Activity,
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('StatusCellTemplate', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, MockIntegrationStatusBadgePipe, MockWorkflowPipe],
      declarations: [WrapperComponent, StatusCellTemplateComponent],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for STATUS cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('status');
  }));

  it('should display the right badge color if the provided status is Active', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const badge = cellTemplate.querySelector('modus-wc-badge[id="statusBadge"]') as any;
    expect(badge.color).toEqual('Fake Status Badge');
  }));

  it('should display the right stage label based on the provided value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const badge = cellTemplate.querySelector('modus-wc-badge[id="statusBadge"]') as any;

    expect(badge.textContent.trim()).toEqual('Transition Status');
  }));
});
