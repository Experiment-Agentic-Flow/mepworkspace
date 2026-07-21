import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { PriceFileProcessingActionsCellTemplateComponent } from './price-file-processing-actions-cell-template.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('PriceFileProcessingActionsCellTemplateComponent', () => {
  let component: PriceFileProcessingActionsCellTemplateComponent;
  let fixture: ComponentFixture<PriceFileProcessingActionsCellTemplateComponent>;

  @Directive({
    selector: '[dxTemplate]',
    standalone: false,
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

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

  const toastServiceStub = MockService(MepToastService, {
    success: () => {},
    error: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PriceFileProcessingActionsCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PriceFileProcessingActionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  const columnMockData = [
    {
      value: 0,
      isNotification: true,
    },
    {
      value: 0,
      isNotification: false,
    },
  ];
  describe('onNotificationClick', () => {
    columnMockData.forEach((testData) => {
      it(`should get the notification or warning tooltip : ${testData.value}`, () => {
        const fixture = TestBed.createComponent(PriceFileProcessingActionsCellTemplateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'onNotificationClick').and.callThrough();
        const result = component.onNotificationClick(testData.value, testData.isNotification);
      });
    });
  });

  describe('onNotificationDownloadClick', () => {
    it(`should call onNotificationDownloadClick method`, () => {
      const fixture = TestBed.createComponent(PriceFileProcessingActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onItemClickSpy = spyOn(component, 'onNotificationDownloadClick').and.callThrough();
      component.onNotificationDownloadClick();
      expect(onItemClickSpy).toHaveBeenCalled();
    });

    it('should show toast message when file downloaded successfully', () => {
      const message = 'File downloaded successfully';
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      const fixture = TestBed.createComponent(PriceFileProcessingActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.returnValue(message);
      spyOn(component, 'onNotificationDownloadClick').and.callThrough();
      component.onNotificationDownloadClick();
      expect(toastService.success).toHaveBeenCalledWith(message, 'priceFileProcessingFileDownloadToastSuccess');
    });
  });
});
