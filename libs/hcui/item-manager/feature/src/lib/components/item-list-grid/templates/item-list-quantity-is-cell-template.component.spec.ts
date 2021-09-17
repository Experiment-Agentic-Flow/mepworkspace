import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { ItemListQuantityIsCellTemplateComponent } from './item-list-quantity-is-cell-template.component';

describe('ItemListQuantityIsCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ItemListQuantityIsCellTemplateComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    }).compileComponents();
  }));

  describe('getTranslation', () => {
    it('Should return count-based if cellValue is 0', () => {
      const fixture = TestBed.createComponent(ItemListQuantityIsCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation(0);

      expect(result).toEqual('count-based');
    });

    it('Should return length-based if cellValue is 1', () => {
      const fixture = TestBed.createComponent(ItemListQuantityIsCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation(1);

      expect(result).toEqual('length-based');
    });

    it('Should throw an error if cellValue is not 0 or 1', () => {
      const fixture = TestBed.createComponent(ItemListQuantityIsCellTemplateComponent);
      const component = fixture.componentInstance;

      expect(() => component.getTranslation(2)).toThrowError("Invalid input: 2");
    });
  });
});
