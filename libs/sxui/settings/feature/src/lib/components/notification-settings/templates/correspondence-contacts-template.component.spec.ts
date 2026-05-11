import { TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { CorrespondenceContactsTemplateComponent } from './correspondence-contacts-template.component';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@jsverse/transloco-locale';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxTagBoxModule, DxTemplateModule, DevExtremeModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { Component, Directive, Input, provideZoneChangeDetection } from '@angular/core';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="contacts" caption="contacts" cellTemplate="correspondenceContactsTemplate"></dxi-data-grid-column>
    <mep-correspondence-contacts-template></mep-correspondence-contacts-template>
  </dx-data-grid>`,
  standalone: false
})

class WrapperComponent {
  dataSource = [
    {
      id: 1,
      type: 'contractorRequestDistributorRelationship',
      typeValue: false,
      selectedFrequency: null,
      contactList: [],
      selectedContacts: []
    },
  ];
};

describe('CorrespondenceContactsWrapperTemplateComponent', () => {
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

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        DxTagBoxModule,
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
      declarations: [CorrespondenceContactsTemplateComponent, WrapperComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display status template', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('contacts');
  }));
});


describe('CorrespondenceContactsTemplateComponent', () => {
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

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [CorrespondenceContactsTemplateComponent, DxTemplateStubDirective],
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
        text: "contact@gmail.com"
      }
      const cell = {
        data: {
          contactList: [],
          selectedContacts: []
        }
      }
      const resultSpy = spyOn(component, 'onCustomEmailCreating').and.callThrough();
      component.onCustomEmailCreating(event, cell);
      expect(resultSpy).toHaveBeenCalled();
      expect(cell.data.selectedContacts.length).toEqual(1);
    });

    it(`should not bind value to contacts field`, () => {
      const fixture = TestBed.createComponent(CorrespondenceContactsTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = {
        text: "contact"
      }
      const cell = {
        data: {
          contactList: ["contact@gmail.com"],
          selectedContacts: ["contact@gmail.com"]
        }
      }
      const resultSpy = spyOn(component, 'onCustomEmailCreating').and.callThrough();
      component.onCustomEmailCreating(event, cell);
      expect(resultSpy).toHaveBeenCalled();
      expect(cell.data.selectedContacts.length).toEqual(1);
      expect(event.text).toEqual(null);
    });

    it(`should check duplicate email value in contacts field`, () => {
      const fixture = TestBed.createComponent(CorrespondenceContactsTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = {
        text: "contact@gmail.com"
      }
      const cell = {
        data: {
          contactList: ["contact@gmail.com"],
          selectedContacts: ["contact@gmail.com"]
        }
      }

      const resultSpy = spyOn(component, 'onCustomEmailCreating').and.callThrough();
      component.onCustomEmailCreating(event, cell);
      expect(resultSpy).toHaveBeenCalled();
      expect(cell.data.selectedContacts.length).toEqual(1);
      expect(event.text).toEqual(null);
    });
  });

  describe('onSelectionChanged', () => {

    it(`should delete selected email from contacts filed`, fakeAsync(() => {
      const fixture = TestBed.createComponent(CorrespondenceContactsTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      tick(100)
      const event = {
        removedItems: ["contact@gmail.com"]
      };
      const cell = {
        data: {
          contactList: ["contact@gmail.com"],
          selectedContacts: ["contact@gmail.com"]
        }
      }
      const resultSpy = spyOn(component, 'onSelectionChanged').and.callThrough();
      component.onSelectionChanged(event, cell);
      expect(resultSpy).toHaveBeenCalled();
      expect(cell.data.selectedContacts.length).toEqual(0);
    }));
  });

});
