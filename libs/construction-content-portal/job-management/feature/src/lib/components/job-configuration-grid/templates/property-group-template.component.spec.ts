import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { DevExtremeModule, DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { PropertyGroupTemplateComponent } from "./property-group-template.component";
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
  <dxi-column dataField="propertyGroup" caption="propertyGroup" cellTemplate="propertyGroupTemplate"></dxi-column>
  <mep-property-group-template></mep-property-group-template>
</dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      propertyGroup: "",
    },
  ];
}

describe('PropertyGroupTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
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
        TranslocoLocaleModule,
      ],
      declarations: [PropertyGroupTemplateComponent, WrapperComponent],
      providers: [ { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display notes value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('propertyGroup');
  }));

});
