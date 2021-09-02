import { estimateStatus } from '@hcworkspace/hcui/estimates/data-access';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { StatusCellTemplateComponent } from './status-cell-template.component';

describe('StatusCellTemplateComponent', () => {
  const translocoServiceStub = <any>{
    translate() {
      return 'translatedValue';
    },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StatusCellTemplateComponent],
      providers: [
        {
          provide: TranslocoService,
          useFactory: () => translocoServiceStub,
        },
      ],
    }).compileComponents();
  });

  describe('getTranslatedValue', () => {
    it('Should translate the Status on current language', () => {
      const fixture = TestBed.createComponent(StatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const status: estimateStatus = 'Draft';
      const result = component.getTranslatedValue(status);

      expect(result).toEqual('translatedValue');
    });

    [
      { status: 'Draft', translocoStringValue: 'draft' },
      { status: 'Lost', translocoStringValue: 'lost' },
      { status: 'Pending', translocoStringValue: 'pending' },
      { status: 'Won', translocoStringValue: 'won' },
    ].forEach((testData) => {
      it(`Should call translocoService with specific value: status:${testData.status}, :translocoStringValue:${testData.translocoStringValue}`, () => {
        const fixture = TestBed.createComponent(StatusCellTemplateComponent);
        const component = fixture.componentInstance;
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate');

        component.getTranslatedValue(testData.status as estimateStatus);

        expect(translocoService.translate).toHaveBeenCalledWith(`status.${testData.translocoStringValue}`);
      });
    });

    it('Should not call translocoService on null value', () => {
      const fixture = TestBed.createComponent(StatusCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      component.getTranslatedValue(null);

      expect(translocoService.translate).toHaveBeenCalledTimes(0);
    });
  });
});
