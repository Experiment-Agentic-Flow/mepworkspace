import { Component } from "@angular/core";
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { OrderProjectNameCellTemplateComponent } from "./order-project-name-cell-template.component";
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="projectName"
      caption="Project Name"
      cellTemplate="projectNameTemplate"
    ></dxi-column>
    <mep-order-project-name-cell-template></mep-order-project-name-cell-template>
  </dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      projectName: 'test'
    }
  ];
};

describe('OrderProjectNameCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [OrderProjectNameCellTemplateComponent, WrapperComponent]
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display projectName value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.innerText).toEqual('test');
    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('projectName');
  }));
});
