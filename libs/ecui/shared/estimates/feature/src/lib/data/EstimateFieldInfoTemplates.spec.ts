import { waitForAsync, TestBed } from "@angular/core/testing";
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { EstimateFieldInfoTemplates } from './EstimateFieldInfoTemplates';
import { TypeId } from './TypeId';

describe('EstimateFieldInfoTemplates', () => {
    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
            ],
            providers: [
                { provide: TranslocoService, useValue: <any>{translate() {}} }
            ]
        }).compileComponents();
    });

    it('translateDisplayNames', () => {
        const trans = TestBed.inject(TranslocoService);
        expect(trans).toBeDefined();
        // Translate wbsItemsByCode.{{code}}.total to '[[wbsTypeName]] Total'
        spyOn(trans, 'translate').and.returnValue('[[wbsTypeName]] Total' as any);
        // Further to '{{name}} Total'
        expect(EstimateFieldInfoTemplates.translateDisplayNames(TypeId.EstimateItem, trans, 'wbsItemsByCode.{{code}}.total')).toBe('{{name}} Total');
        
        // else path
        EstimateFieldInfoTemplates.translateDisplayNames(TypeId.TotalsPageRowItem, trans, 'calculatedTotalsByCostTypeCode.{{code}}.quantity');
        EstimateFieldInfoTemplates.translateDisplayNames(TypeId.WbsItem, trans, 'any');
        EstimateFieldInfoTemplates.translateDisplayNames(TypeId.WbsItem, undefined, 'any');
    })
})