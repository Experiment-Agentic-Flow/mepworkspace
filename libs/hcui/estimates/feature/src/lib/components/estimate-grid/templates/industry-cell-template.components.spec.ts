import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { IndustryCellTemplateComponent } from './industry-cell-template.component';

describe('IndustryCellTemplateComponent', () => {
  const translocoServiceStub = <any>{
    translate() {
      return 'translatedValue';
    },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [IndustryCellTemplateComponent],
      providers: [
        {
          provide: TranslocoService,
          useFactory: () => translocoServiceStub,
        },
      ],
    }).compileComponents();
  });

  describe('getTranslatedValue', () => {
    it('Should translate the industry on current language', () => {
      const fixture = TestBed.createComponent(IndustryCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslatedValue(DiscriminatorIndustry.Mechanical);

      expect(result).toEqual('translatedValue');
    });

    [
      { industry: DiscriminatorIndustry.Electrical, translocoStringValue: 'electrical' },
      { industry: DiscriminatorIndustry.Mechanical, translocoStringValue: 'mechanical' },
    ].forEach((testData) => {
      it(`Should call translocoService with specific value: status:${testData.industry}, :translocoStringValue:${testData.translocoStringValue}`, () => {
        const fixture = TestBed.createComponent(IndustryCellTemplateComponent);
        const component = fixture.componentInstance;
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate');

        component.getTranslatedValue(testData.industry);

        expect(translocoService.translate).toHaveBeenCalledWith(`estimates.grid.${testData.translocoStringValue}`);
      });
    });

    it('Should not call translocoService on null value', () => {
      const fixture = TestBed.createComponent(IndustryCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate');

      component.getTranslatedValue(null);

      expect(translocoService.translate).toHaveBeenCalledTimes(0);
    });
  });
});
