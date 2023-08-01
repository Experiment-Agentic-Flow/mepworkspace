import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';

import { CorrespondenceTypeHeaderTemplateComponent } from './correspondence-type-header-template.component';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { Component, Directive, Input } from '@angular/core';
import { of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import { CorrespondenceTypeTemplateComponent } from './correspondence-type-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" cellTemplate="correspondenceTypeHeaderTemplate"></dxi-column>
    <mep-correspondence-type-template></mep-correspondence-type-template>
  </dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      type: '',
      frequency: '',
      contacts: ''
    },
  ];
  caption = '';
  name = '';
};

describe('correspondenceTypeHeaderTemplate', () => {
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [
        CorrespondenceTypeHeaderTemplateComponent,
        WrapperComponent,
        MockComponent(CorrespondenceTypeTemplateComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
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
});

describe('CorrespondenceTypeHeaderTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() { },
  };

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [CorrespondenceTypeHeaderTemplateComponent, DxTemplateStubDirective],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    }).compileComponents();
  }));

  describe('headerToggleClickEvent', () => {
    it(`should call the method headerToggleClickEvent`, () => {
      const fixture = TestBed.createComponent(CorrespondenceTypeHeaderTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = { value: true };
      const cell = {
        typeValue: false
      };
      const emitSpy = spyOn(component.onHeaderToggleSwitchClick, 'emit');

      component.headerToggleClickEvent(event, cell);

      expect(emitSpy).toHaveBeenCalled();
    });
  });
});
