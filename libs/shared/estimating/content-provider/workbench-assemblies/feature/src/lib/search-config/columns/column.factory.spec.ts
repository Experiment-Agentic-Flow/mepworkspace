import { TestBed } from '@angular/core/testing';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { ColumnFactory } from './column.factory';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

describe('ColumnFactory', () => {
  let scopes: ProviderScope[];

  beforeEach(() => {
    jest.clearAllMocks();
    scopes = [{ scope: featureScopeName }];
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [ColumnFactory, { provide: TRANSLOCO_SCOPE, useFactory: () => scopes }],
    });
  });

  describe('getColumns', () => {
    it('should return two columns with correct dataFields', () => {
      const transloco = TestBed.inject(TranslocoService);
      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of('Translated Caption'));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns().subscribe((result) => (columns = result));

      expect(columns).toHaveLength(2);
      expect(columns[0].dataField).toBe('name');
      expect(columns[1].dataField).toBe('assemblyType');
    });

    it('should translate column captions correctly', () => {
      const transloco = TestBed.inject(TranslocoService);
      const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockImplementation((key) => {
        if (key === 'columns.name') return of('Name');
        if (key === 'columns.assemblyType') return of('AssemblyType');
        return of('Default Caption');
      });

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns().subscribe((result) => (columns = result));

      expect(columns[0].caption).toBe('Name');
      expect(columns[1].caption).toBe('AssemblyType');
      expect(selectTranslateSpy).toHaveBeenCalledWith('columns.name', {}, scopes[0]);
      expect(selectTranslateSpy).toHaveBeenCalledWith('columns.assemblyType', {}, scopes[0]);
    });

    it('should configure assemblyType column with correct properties', () => {
      const transloco = TestBed.inject(TranslocoService);
      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of('Caption'));

      const subject = TestBed.inject(ColumnFactory);
      let columns: MEPColumnOptions[];
      subject.getColumns().subscribe((result) => (columns = result));

      const assemblyTypeColumn = columns.find((c) => c.dataField === 'assemblyType');
      expect(assemblyTypeColumn.width).toBe('25%');
      expect(assemblyTypeColumn.visible).toBe(true);
      expect((assemblyTypeColumn as any).customizeText).toBeDefined();
    });

    describe('assemblyType customizeText', () => {
      let customizeTextFn: (cellInfo: any) => string;

      beforeEach(() => {
        const transloco = TestBed.inject(TranslocoService);
        jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of('Caption'));
        jest.spyOn(transloco, 'translate').mockImplementation((key) => {
          switch (key) {
            case `${featureScopeName}.designation.assemblyType.count`:
              return 'Count';
            case `${featureScopeName}.designation.assemblyType.length`:
              return 'Length';
            case `${featureScopeName}.designation.assemblyType.countAndLength`:
              return 'Count and Length';
            default:
              return key;
          }
        });

        const subject = TestBed.inject(ColumnFactory);
        let columns: MEPColumnOptions[];
        subject.getColumns().subscribe((result) => (columns = result));

        const assemblyTypeColumn = columns.find((c) => c.dataField === 'assemblyType');
        customizeTextFn = (assemblyTypeColumn as any).customizeText;
      });

      it('should return translated text for Count assembly type', () => {
        const result = customizeTextFn({ value: AssemblyType.Count });
        expect(result).toBe('Count');
      });

      it('should return translated text for Length assembly type', () => {
        const result = customizeTextFn({ value: AssemblyType.Length });
        expect(result).toBe('Length');
      });

      it('should return translated text for LengthAndCount assembly type', () => {
        const result = customizeTextFn({ value: AssemblyType.LengthAndCount });
        expect(result).toBe('Count and Length');
      });

      it('should return string representation for unknown assembly type', () => {
        const result = customizeTextFn({ value: 99 });
        expect(result).toBe('99');
      });

      it('should return empty string for null or undefined assembly type', () => {
        expect(customizeTextFn({ value: null })).toBe('');
        expect(customizeTextFn({ value: undefined })).toBe('');
      });
    });
  });

  it('should not leave active translation subscriptions', () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns().subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it('should use the correct translation scope', () => {
    const expectedScope = { scope: featureScopeName };
    scopes.push({ scope: 'other-feature-scope' });

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });

  it('should handle missing translation scope gracefully', () => {
    scopes.length = 0; // Clear scopes

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ColumnFactory);
    subject.getColumns().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), undefined);
  });
});
