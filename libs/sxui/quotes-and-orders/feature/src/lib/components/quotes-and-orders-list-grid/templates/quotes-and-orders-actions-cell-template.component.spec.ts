import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { QuotesAndOrdersActionsCellTemplateComponent } from './quotes-and-orders-actions-cell-template.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('QuotesAndOrdersActionsCellTemplateComponent', () => {
  let component: QuotesAndOrdersActionsCellTemplateComponent;
  let fixture: ComponentFixture<QuotesAndOrdersActionsCellTemplateComponent>;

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
      declarations: [QuotesAndOrdersActionsCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuotesAndOrdersActionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getTranslatedValue', () => {
    it(`should return correct translated data `, () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.callThrough();
      const result = component.getTranslatedValue('all');
      expect(result).toEqual('all');
    });
  });

  describe('onItemClick', () => {
    it(`should call onItemClick method`, () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onItemClickSpy = spyOn(component, 'onItemClick').and.callThrough();
      component.onItemClick();
      expect(onItemClickSpy).toHaveBeenCalled();
    });

    it('should show toast message when file downloaded successfully', () => {
      const message = 'File downloaded successfully';
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      const fixture = TestBed.createComponent(QuotesAndOrdersActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.returnValue(message);
      spyOn(component, 'onItemClick').and.callThrough();
      component.onItemClick();
      expect(toastService.success).toHaveBeenCalledWith(message, 'quotesAndOrdersFileDownloadToastSuccess');
    });
  });
});
