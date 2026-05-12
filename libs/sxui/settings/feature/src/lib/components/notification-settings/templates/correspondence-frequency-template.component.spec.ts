import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CorrespondenceFrequencyTemplateComponent } from './correspondence-frequency-template.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { Component, provideZoneChangeDetection } from '@angular/core';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column [dataField]="dataField" [caption]="caption" cellTemplate="correspondenceFrequencyTemplate"></dxi-data-grid-column>
    <mep-correspondence-frequency-template></mep-correspondence-frequency-template>
  </dx-data-grid>`,
  standalone: false
})

class WrapperComponent {
  dataSource = [
    {
          id: 1,
          type: 'contractorRequestDistributorRelationship',
          typeValue: false,
          selectedFrequency: '40hz',
          selectedContacts: [
            {
              "id": 1,
              "email": "abc@xyz.com"
            }
          ]
    },
  ];
  dataField = '';
  caption = '';
};
describe('CorrespondenceFrequencyTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  const columnMockData = [
    {
      dataField: 'frequency',
      caption: 'Frequency',
      expectedText: '',
      expectedRow: '0',
      expectField: 'frequency',
    },
  ];
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        DxDataGridModule, DxTemplateModule, DxSelectBoxModule
      ],
      declarations: [
        CorrespondenceFrequencyTemplateComponent,WrapperComponent
      ],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
        provideZoneChangeDetection()
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  columnMockData.forEach((testData) => {
    it(`should display text, data-test-row and data-test-field value for ${testData.caption}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataField = testData.dataField;
      component.caption = testData.caption;
      fixture.detectChanges();

      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
      expect(cellTemplate.innerText).toEqual(testData.expectedText);
      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual(testData.expectedRow);
    }));
  });
});
