import { Component } from "@angular/core";
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { DxTemplateModule } from "devextreme-angular";
import { DxDataGridModule } from "devextreme-angular/ui/data-grid";
import { MockService } from "ng-mocks";
import { EMPTY } from "rxjs";
import { BomCellTemplateComponent } from "./bom-cell-template.component";
import { StateService } from '../../../application-services/state.service';

@Component({
    template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
      <dxi-column
        dataField="bomName"
        caption="Bom Name"
        cellTemplate="bomTemplate"
      ></dxi-column>
      <mep-bom-cell-template></mep-bom-cell-template>
    </dx-data-grid>`,
  })

class WrapperComponent {
  dataSource = [
    {
      bomId: 'bomId',
      bomName: 'test'
    }
  ];
};

const ordersFacadeStub = MockService(OrdersFacade, {
  projectInfo$: EMPTY,
  loadProjectInfo: () => {}
});

const stateServiceStub = MockService(StateService, {
  selectProject: () => {}
})

describe('BomNameTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule, RouterTestingModule],
        declarations: [BomCellTemplateComponent, WrapperComponent],
        providers: [
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
          { provide: StateService , useFactory: () => stateServiceStub }
        ]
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
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('bomName');
  }));

  it('should display bomName value from anchor tag', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectElement = cellTemplate.querySelector('a') as HTMLAnchorElement;
    expect(projectElement.innerText.trim()).toEqual('test');
  }));

  it('should display bomId value from anchor tag', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectElement = cellTemplate.querySelector('a') as HTMLAnchorElement;
    const routerLink = projectElement.getAttribute('href');
    expect(routerLink).toEqual('/bom/bomId');
  }));
});
