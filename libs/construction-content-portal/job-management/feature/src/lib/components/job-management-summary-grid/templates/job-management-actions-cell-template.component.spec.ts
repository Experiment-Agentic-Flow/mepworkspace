import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { JobManagementActionsCellTemplateComponent } from './job-management-actions-cell-template.component';
import { Directive, Input } from '@angular/core';

describe('JobManagementActionsCellTemplateComponent', () => {
  let component: JobManagementActionsCellTemplateComponent;
  let fixture: ComponentFixture<JobManagementActionsCellTemplateComponent>;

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

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobManagementActionsCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(JobManagementActionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getTranslatedValue', () => {
    it(`should return correct translated data `, () => {
      const fixture = TestBed.createComponent(JobManagementActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.callThrough();
      const result = component.getTranslatedValue('all');
      expect(result).toEqual('all');
    });
  });

  describe('onItemClick', () => {
    it(`should call onItemClick method`, () => {
      const fixture = TestBed.createComponent(JobManagementActionsCellTemplateComponent);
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
      const fixture = TestBed.createComponent(JobManagementActionsCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.returnValue(message);
      spyOn(component, 'onItemClick').and.callThrough();
      component.onItemClick();
      expect(toastService.success).toHaveBeenCalledWith(message, 'jobManagementFileDownloadToastSuccess');
    });
  });
});
