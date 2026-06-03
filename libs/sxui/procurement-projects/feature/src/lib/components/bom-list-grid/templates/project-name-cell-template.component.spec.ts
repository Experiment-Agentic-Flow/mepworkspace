import { Component, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { ProjectNameCellTemplateComponent } from "./project-name-cell-template.component";
import { DxDataGridModule, DxTemplateModule, DxTooltipComponent } from 'devextreme-angular';
import { RouterTestingModule } from "@angular/router/testing";
import { BomCellTemplateComponent } from "./bom-cell-template.component";
import { SxuiProjectsFacade } from "@hcworkspace/sxui/procurement-projects/data-access";
import { ProjectsFacade } from "@hcworkspace/shared/platform/projects/data-access";
import { EMPTY } from "rxjs";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      dataField="projectName"
      caption="Project Name"
      cellTemplate="projectNameTemplate"
    ></dxi-data-grid-column>
    <mep-project-name-cell-template></mep-project-name-cell-template>
  </dx-data-grid>`,
  standalone: false
})

class WrapperComponent {
  dataSource = [
    {
      projectId: 'projectId',
      projectName: 'test'
    }
  ];
};

const projectsFacadeStub = <any>{
  selectedProjectId$: EMPTY,
  selectProject() {},
};

describe('ProjectNameCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [
          DxDataGridModule,
          DxTemplateModule,
          RouterTestingModule.withRoutes([{ path: 'projects/projectId', component: BomCellTemplateComponent }]),
        ],
        providers: [
          { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
          { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        provideZoneChangeDetection()
      ],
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
    const fixture = TestBed.createComponent(WrapperComponent);
    const projectsFacade: ProjectsFacade = TestBed.inject(ProjectsFacade);
    spyOn(projectsFacade, 'selectProject');
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectName = cellTemplate.querySelector('a') as HTMLAnchorElement;

    projectName.click();

    expect(projectsFacade.selectProject).toHaveBeenCalledWith('projectId');
  }));
});
