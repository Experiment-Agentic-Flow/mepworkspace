import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component } from '@angular/core';
import { DxDataGridModule } from 'devextreme-angular';
import { StatusCellTemplateComponent } from './status-cell-template.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-status-cell-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied"></mep-status-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
}

describe('StatusCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
    
      declarations: [StatusCellTemplateComponent, WrapperComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should translate the status', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translocoService, 'translate');
    const status = 'None';

    const statusCellTemplateComponent = new StatusCellTemplateComponent(translocoService);
    statusCellTemplateComponent.translateStatus(status);

    expect(translateSpy).toHaveBeenCalled();
  });

  
});
