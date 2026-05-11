import { Component, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { ContractorBranchCellTemplateComponent } from "./contractor-branch-cell-template.component";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
  <dxi-data-grid-column dataField="branch" caption="branch" cellTemplate="branchTemplate"></dxi-data-grid-column>
  <mep-contractor-branch-cell-template></mep-contractor-branch-cell-template>
</dx-data-grid>`,
  standalone: false
})

class WrapperComponent {
  dataSource = [
    {
      branch: 'test',
    },
  ];
}

describe('ContractorBranchCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [ContractorBranchCellTemplateComponent, WrapperComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display branch value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.innerText).toEqual('test');
    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('branch');
  }));

  it('should display branch value from bold tag', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const element = cellTemplate.querySelector('b') as HTMLElement;
    expect(element.innerText.trim()).toEqual('test');
  }));
});

