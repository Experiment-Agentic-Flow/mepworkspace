import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { PriceFileProcessingActionsCellTemplateComponent } from './price-file-processing-actions-cell-template.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { MockService } from 'ng-mocks';

describe('PriceFileProcessingActionsCellTemplateComponent', () => {
  let component: PriceFileProcessingActionsCellTemplateComponent;
  let fixture: ComponentFixture<PriceFileProcessingActionsCellTemplateComponent>;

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
      declarations: [PriceFileProcessingActionsCellTemplateComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PriceFileProcessingActionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  }); 
});
