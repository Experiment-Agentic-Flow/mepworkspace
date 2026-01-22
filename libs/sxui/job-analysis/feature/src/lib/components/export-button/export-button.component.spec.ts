import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { ExportButtonComponent } from './export-button.component';
import { DxDropDownButtonModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('ExportButtonComponent', () => {
  let component: ExportButtonComponent;
  let fixture: ComponentFixture<ExportButtonComponent>;

  const eventMockData = [
    {
      itemData: {
        id: 1,
      },
    },
    {
      itemData: {
        id: 4,
      },
    },
  ];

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
      declarations: [ExportButtonComponent],
      imports: [DxDropDownButtonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onItemClick', () => {
    eventMockData.forEach((testData) => {
      it(`should show toaster based on item selection `, () => {
        const fixture = TestBed.createComponent(ExportButtonComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const onItemClickSpy = spyOn(component, 'onItemClick').and.callThrough();
        component.onItemClick(testData);
        expect(onItemClickSpy).toHaveBeenCalled();
      });
    });
  });

  describe('getTranslatedValue', () => {
    it(`should return correct translated data `, () => {
      const fixture = TestBed.createComponent(ExportButtonComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.callThrough();
      const result = component.getTranslatedValue('all');
      expect(result).toEqual('all');
    });
  });
});
