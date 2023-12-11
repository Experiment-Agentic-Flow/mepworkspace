import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { discardPeriodicTasks, fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { JobManagementFacade } from "@hcworkspace/construction-content-portal/job-management/data-access";
import { DevExtremeModule, DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MockService } from "ng-mocks";
import { MappedToPropertyTemplateComponent } from "./mapped-to-property-template.component";
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { NgSelectModule } from "@ng-select/ng-select";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
  <dxi-column dataField="mappedTo" caption="Mapped To" cellTemplate="mappedToPropertyTemplate"></dxi-column>
  <mep-mapped-to-property-template></mep-mapped-to-property-template>
</dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      mappedTo: "",
    },
  ];
}

describe('MappedToPropertyTemplateComponent', () => {

  beforeEach(waitForAsync(() => {

    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleAddNewPropertyValueDialog: () => {},
    });

    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        DevExtremeModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [MappedToPropertyTemplateComponent, WrapperComponent],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display maped to value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('mappedTo');
  }));

});

describe('MappedToPropertyTemplateComponent', ()=> {

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleAddNewPropertyValueDialog: () => {},
    });

    TestBed.configureTestingModule({
      declarations: [MappedToPropertyTemplateComponent],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
    }).compileComponents();
  }));

  it('should open add new property value dialog', fakeAsync(() => {
    const fixture = TestBed.createComponent(MappedToPropertyTemplateComponent);
    const component = fixture.componentInstance;
    let data = {
      id: 1,
      providedName: "Property",
      mappedTo: "Property Value",
      mapStatus: "User Mapped"
    }
    spyOn(component, 'onAddNewPropertyValueDialogOpen').and.callThrough();
    component.onAddNewPropertyValueDialogOpen(data);
    tick(500);
    expect(component.onAddNewPropertyValueDialogOpen).toHaveBeenCalled();
    discardPeriodicTasks();
  }));

  it('should emit the mappedTo value', () => {
    const fixture = TestBed.createComponent(MappedToPropertyTemplateComponent);
    const component = fixture.componentInstance;
    const spy = spyOn(component.emitMappedToValue, 'emit');
    spyOn(component, 'updateMappedToColumn').and.callThrough();
    component.updateMappedToColumn();
    expect(spy).toHaveBeenCalled();
    expect(component.updateMappedToColumn).toHaveBeenCalled();
  });

});
