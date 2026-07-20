import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';

import { CorrespondenceTypeHeaderTemplateComponent } from './correspondence-type-header-template.component';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { Component, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import { CorrespondenceTypeTemplateComponent } from './correspondence-type-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      [dataField]="dataField"
      [caption]="caption"
      cellTemplate="correspondenceTypeHeaderTemplate"
    ></dxi-data-grid-column>
    <mep-correspondence-type-template></mep-correspondence-type-template>
  </dx-data-grid>`,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      type: '',
      frequency: '',
      contacts: '',
    },
  ];
  caption = '';
  name = '';
}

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
        MockComponent(CorrespondenceTypeTemplateComponent),
      ],
      providers: [{ provide: TranslocoService, useFactory: () => translocoServiceStub }, provideZoneChangeDetection()],
    }).compileComponents();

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
    localizeNumber() {},
  };

  @Directive({
    selector: '[dxTemplate]',
    standalone: false,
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
        typeValue: false,
      };
      const emitSpy = spyOn(component.onHeaderToggleSwitchClick, 'emit');

      component.headerToggleClickEvent(event, cell);

      expect(emitSpy).toHaveBeenCalled();
    });
  });
});
