import { Component, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { DxTemplateModule, DxTooltipComponent } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { MockService } from 'ng-mocks';
import { BomCellTemplateComponent } from './bom-cell-template.component';
import { Navigation, NavigationExtras, Router } from '@angular/router';
import { StateService } from '../../../application-services/state.service';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="bomName" caption="Bom Name" cellTemplate="bomTemplate"></dxi-data-grid-column>
    <mep-bom-cell-template></mep-bom-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      bomId: '1',
      bomName: 'test',
      projectId: '2',
      projectName: 'project-name',
    },
  ];
}

const stateServiceStub = MockService(StateService, {
  selectProject: () => {},
});

describe('BomNameTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        RouterTestingModule.withRoutes([{ path: 'bom/1', component: BomCellTemplateComponent }]),
      ],
      declarations: [BomCellTemplateComponent, WrapperComponent, DxTooltipComponent],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  }));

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
    expect(routerLink).toEqual('/bom/1');
  }));

  it('should set right previous route', fakeAsync(() => {
    const router = TestBed.inject(Router);

    spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
      previousNavigation: <NavigationExtras>{
        finalUrl: '/bom/1',
      },
    });

    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const bom = cellTemplate.querySelector('a') as HTMLAnchorElement;

    bom.click();
    let previousRoute = JSON.parse(sessionStorage.getItem('previousRoute'));

    expect(previousRoute.route).toEqual('/bom/1');

    flush();
  }));
});
