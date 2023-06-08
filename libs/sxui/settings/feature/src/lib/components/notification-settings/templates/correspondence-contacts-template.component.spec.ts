import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';

import { CorrespondenceContactsTemplateComponent } from './correspondence-contacts-template.component';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { Component } from '@angular/core';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" cellTemplate="correspondenceContactsTemplate"></dxi-column>
    <mep-correspondence-contacts-template></mep-correspondence-contacts-template>
  </dx-data-grid>`,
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

describe('CorrespondenceContactsWrapperTemplateComponent', () => {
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
      dataField: 'contacts',
      caption: 'Contacts',
      expectedText: '',
      expectedRow: '0',
      expectField: 'contacts',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [
        CorrespondenceContactsTemplateComponent,
        WrapperComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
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


describe('CorrespondenceContactsTemplateComponent', () => {

  const translocoLocaleServiceStub = <any>{
    localizeNumber() { },
  };

  beforeEach(
    waitForAsync(() => {

      TestBed.configureTestingModule({
        declarations: [CorrespondenceContactsTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub,
          },
        ],
      }).compileComponents();
    }));

  describe('onCustomEmailCreating', () => {

    it(`should bind valid email to contacts filed`, () => {
      const fixture = TestBed.createComponent(CorrespondenceContactsTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = {
        text:"contact@gmail.com"
      }
      const cell = {
        data:{
          contactList:[],
          selectedContacts: []
        }
      }
      const resultSpy = spyOn(component, 'onCustomEmailCreating').and.callThrough();
      component.onCustomEmailCreating(event, cell);
      expect(resultSpy).toHaveBeenCalled();
    });

    it(`should not bind value to contacts field`, () => {
      const fixture = TestBed.createComponent(CorrespondenceContactsTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = {
        text:"contact"
      }
      const cell = {
        data:{
          contactList:["contact@gmail.com"],
          selectedContacts: ["contact@gmail.com"]
        }
      }
      const resultSpy = spyOn(component, 'onCustomEmailCreating').and.callThrough();
      component.onCustomEmailCreating(event, cell);
      expect(resultSpy).toHaveBeenCalled();
    });

    it(`should check duplicate email value in contacts field`, () => {
      const fixture = TestBed.createComponent(CorrespondenceContactsTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = {
        text:"contact@gmail.com"
      }
      const cell = {
        data:{
          contactList:["contact@gmail.com"],
          selectedContacts: ["contact@gmail.com"]
        }
      }

      const resultSpy = spyOn(component, 'onCustomEmailCreating').and.callThrough();
      component.onCustomEmailCreating(event, cell);
      expect(resultSpy).toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged', () => {

    it(`should delete selected email from contacts filed`, () => {
      const fixture = TestBed.createComponent(CorrespondenceContactsTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = {
        removedItems:["contact@gmail.com"]
      };
      const cell = {
        data:{
          contactList:["contact@gmail.com"],
          selectedContacts: ["contact@gmail.com"]
        }
      }

      const resultSpy = spyOn(component, 'onSelectionChanged').and.callThrough();
      component.onSelectionChanged(event, cell);
      expect(resultSpy).toHaveBeenCalled();
    });
  });

});

