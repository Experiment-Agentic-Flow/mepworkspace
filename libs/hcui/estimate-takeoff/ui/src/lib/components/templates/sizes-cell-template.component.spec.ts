import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { SizesCellTemplateComponent } from './sizes-cell-template.component';
import { using } from 'jasmine-test-cases';

describe('SizesCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [SizesCellTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub,
          },
        ],
      }).compileComponents();
    })
  );

  describe('formatSizes', () => {
    using
      .cases(
        [null, null, null, null, null],
        [null, null, null, 'size', 'size'],
        ['1', null, null, 'size', '1'],
        ['1', '2', null, 'size', '1x2'],
        ['1', '2', '3', 'size', '1x2x3']
      )
      .it('formatSizes should return the sizes concatenated', (sizeOne, sizeTwo, sizeThree, size, expectedResult) => {
        const fixture = TestBed.createComponent(SizesCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.formatSizes([sizeOne, sizeTwo, sizeThree], size);

        expect(result).toEqual(expectedResult);
      });
  });
});
