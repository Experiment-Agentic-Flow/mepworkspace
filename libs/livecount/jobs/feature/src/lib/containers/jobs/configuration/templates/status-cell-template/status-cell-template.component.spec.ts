import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { StatusCellTemplateComponent } from './status-cell-template.component';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular';
import { MockComponent, MockModule } from 'ng-mocks';

@Component({
  template: `
    <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
      <mep-status-cell-template></mep-status-cell-template>
    </dx-data-grid>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  cell = { value: 'ACTIVE' };
}

describe('StatusCellTemplateComponent', () => {
  let wrapperComponent: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en', 'fr'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        MockModule(DxDataGridModule),
      ],
      declarations: [StatusCellTemplateComponent, WrapperComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    wrapperComponent = fixture.componentInstance;
    fixture.detectChanges();

    translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
      const translations = {
        'mepEstimates.status.none': 'Aucun',
      };
      return translations[key] || key;
    });
  });

  it('should create', () => {
    expect(wrapperComponent).toBeTruthy();
  });

  it('should render StatusCellTemplateComponent', () => {
    const statusCellTemplateElement = fixture.debugElement.query(By.css('mep-status-cell-template'));

    expect(statusCellTemplateElement).toBeTruthy();
  });

  it('should translate status', () => {
    const statusCellTemplateElement = fixture.debugElement.query(By.css('mep-status-cell-template'));
    const statusCellTemplateComponent = statusCellTemplateElement.componentInstance as StatusCellTemplateComponent;
    const value = 'none';
    const expectedTranslation = 'Aucun';

    const result = statusCellTemplateComponent.translateStatus(value);

    expect(translocoService.translate).toHaveBeenCalledWith('mepEstimates.status.none');
    expect(result).toBe(expectedTranslation);
  });
});
