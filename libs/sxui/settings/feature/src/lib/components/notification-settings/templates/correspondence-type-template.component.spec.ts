import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { CorrespondenceTypeTemplateComponent } from './correspondence-type-template.component';
import { Component, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@jsverse/transloco-locale';
import { of } from 'rxjs';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column [dataField]="dataField" [caption]="caption" cellTemplate="correspondenceTypeTemplate"></dxi-data-grid-column>
    <mep-correspondence-type-template></mep-correspondence-type-template>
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

describe('TypeTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };
  const columnMockData = [
    {
      dataField: 'type',
      caption: 'Correspondence Type',
      expectedText: '',
      expectedRow: '0',
      expectField: 'type',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [
        CorrespondenceTypeTemplateComponent, WrapperComponent
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        provideZoneChangeDetection()
      ]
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

describe('CorrespondenceTypeTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() { },
  };

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [CorrespondenceTypeTemplateComponent, DxTemplateStubDirective],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    }).compileComponents();
  }));

  describe('onSwitchValueClick', () => {
    it(`should call the method onSwitchValueClick`, () => {
      const fixture = TestBed.createComponent(CorrespondenceTypeTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = { value: true };
      const cell = {
        data: {
          typeValue: false
        }
      };
      const resultSpy = spyOn(component, 'onSwitchValueClick').and.callThrough();
      component.onSwitchValueClick(event, cell);
      expect(resultSpy).toHaveBeenCalled();
    });
  });
});
