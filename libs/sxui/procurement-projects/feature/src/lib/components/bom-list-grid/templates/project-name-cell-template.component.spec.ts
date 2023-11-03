import { Component } from "@angular/core";
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { ProjectNameCellTemplateComponent } from "./project-name-cell-template.component";
import { DxDataGridModule, DxTemplateModule, DxTooltipComponent } from 'devextreme-angular';
import { RouterTestingModule } from "@angular/router/testing";
import { StateService } from "@hcworkspace/sxui/orders/feature";
import { MockService } from "ng-mocks";
import { BomCellTemplateComponent } from "./bom-cell-template.component";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="projectName"
      caption="Project Name"
      cellTemplate="projectNameTemplate"
    ></dxi-column>
    <mep-project-name-cell-template></mep-project-name-cell-template>
  </dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      projectId: 'projectId',
      projectName: 'test'
    }
  ];
};

const stateServiceStub = MockService(StateService, {
  selectProject: () => {},
});

describe('ProjectNameCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [
          DxDataGridModule,
          DxTemplateModule,
          RouterTestingModule.withRoutes([{ path: 'projects/projectId', component: BomCellTemplateComponent }]),
        ],
        providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
        declarations: [ProjectNameCellTemplateComponent, DxTooltipComponent, WrapperComponent]
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display projectName value from cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectElement = cellTemplate.querySelector('a') as HTMLAnchorElement;

    expect(projectElement.innerText.trim()).toEqual('test');
    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('projectName');
  }));

  it('should display projectName value from anchor tag', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectElement = cellTemplate.querySelector('a') as HTMLAnchorElement;
    expect(projectElement.innerText.trim()).toEqual('test');
  }));

  it('should display projectId value from anchor tag', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectElement = cellTemplate.querySelector('a') as HTMLAnchorElement;
    const routerLink = projectElement.getAttribute('href');
    expect(routerLink).toEqual('/projects/projectId');
  }));

  it('should selectProject', fakeAsync(() => {
    const stateService = TestBed.inject(StateService);
    const fixture = TestBed.createComponent(WrapperComponent);
    spyOn(stateService, 'selectProject');
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectName = cellTemplate.querySelector('a') as HTMLAnchorElement;

    projectName.click();

    expect(stateService.selectProject).toHaveBeenCalledWith('projectId');
  }));
});
