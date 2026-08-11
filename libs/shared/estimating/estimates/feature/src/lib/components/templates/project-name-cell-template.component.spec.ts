import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';

import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { ProjectNameCellTemplateComponent } from './project-name-cell-template.component';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="name" caption="Name" cellTemplate="projectNameCellTemplate"></dxi-data-grid-column>
    <mep-project-name-cell-template></mep-project-name-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      name: 'project 1',
      hasAccessToProject: false,
    },
    {
      name: 'project 2',
      hasAccessToProject: true,
    },
  ];
}

describe('ProjectNameCellTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [WrapperComponent, ProjectNameCellTemplateComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplates = (fixture.debugElement.nativeElement as HTMLElement).querySelectorAll('.dx-template-wrapper');
    const cellTemplate = cellTemplates.item(0);
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('name');
  }));

  it('should show not-invited-project icon', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.dataSource = [
      {
        name: 'project 2',
        hasAccessToProject: false,
      },
    ];
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const notInvitedProjectIconImg = cellTemplate.querySelector(
      'img[data-test-field="notInvitedProjectIcon"]'
    ) as HTMLImageElement;

    expect(notInvitedProjectIconImg.src).toContain('/assets/estimation/images/not-invited-project.svg');
    expect(notInvitedProjectIconImg.className).toEqual('icon-notification');
  }));

  it('should not show not-invited-project icon', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.dataSource = [
      {
        name: 'project 2',
        hasAccessToProject: true,
      },
    ];
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const notInvitedProjectIconImg = cellTemplate.querySelector(
      'img[data-test-field="notInvitedProjectIcon"]'
    ) as HTMLImageElement;

    expect(notInvitedProjectIconImg).toEqual(null);
  }));
});
