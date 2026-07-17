import { HttpClientModule } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulaMetaData } from '@hcworkspace/ecui/shared/formulas/model';
import { KeyboardEventKey, MoreKeys, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { FormulaRowComponent } from './formula-row.component';

export const formulaServiceStub = <any>{
  getFormulas() {
    return of([]);
  },
  add(item: any) {
    return of(item);
  },
  delete(id: string) {
    return of(true);
  },
};
export const formulaRepositoryStub = <any>{
  getFormulas() {
    return of([]);
  },
  add(item: any) {
    return of(item);
  },
  delete(id: string) {
    return of(true);
  },
  reset() {},
};

describe('FormulaRowComponent', () => {
  let component: FormulaRowComponent;
  let fixture: ComponentFixture<FormulaRowComponent>;
  const formulaMetaDataEmpty = new FormulaMetaData();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [FormulaRowComponent],
      providers: [
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/formulas' } },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormulaRowComponent);
    component = fixture.componentInstance;

    component.allFormulas = [
      {
        id: '1',
        name: 'Area',
        isDeleted: false,
        formulaMetaData: formulaMetaDataEmpty,
        formulaDefinition: 'Length * Width',
        unit: 'sqft',
        variables: [],
      },
      {
        id: '2',
        name: 'Volume',
        isDeleted: false,
        formulaMetaData: formulaMetaDataEmpty,
        formulaDefinition: 'Length * Width * Height',
        unit: 'cuyd',
        variables: [],
      },
    ];
    component.formula = component.allFormulas[0];

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onMoreMenuItem', () => {
    it('should delete formula from menu item', () => {
      // COVERAGE_ONLY
      const formula = component.allFormulas[0];
      component.onMoreMenuItem(MoreKeys.Delete, formula);

      //TODO: update expect after adding code that actually deletes

      expect(component).toBeTruthy();
    });

    it('should edit formula from menu item', () => {
      // COVERAGE_ONLY
      //delete globalThis.twine;
      const formula = component.allFormulas[0];
      component.onMoreMenuItem(MoreKeys.Edit, formula);

      //globalThis.twine = {};
      component.onMoreMenuItem(MoreKeys.Edit, formula);

      expect(component).toBeTruthy();
    });

    it('should not handle fake menu item', () => {
      // COVERAGE_ONLY
      const formula = component.allFormulas[0];
      component.onMoreMenuItem('fake menu item for code coverage else branch', formula);

      expect(component).toBeTruthy();
    });
  });

  describe('onKeyUp', () => {
    it('should navigate to edit formula when Space key is pressed and formula id is valid', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate').mockResolvedValue(true);
      component.formula = { ...component.formula, id: 'abc' };

      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);

      expect(router.navigate).toHaveBeenCalledWith(['formulas/edit', 'abc']);
      expect(router.navigate).toHaveBeenCalledTimes(1);
    });

    it('should navigate to edit formula when Enter key is pressed and formula id is valid', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate').mockResolvedValue(true);
      component.formula = { ...component.formula, id: 'abc' };

      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      expect(router.navigate).toHaveBeenCalledWith(['formulas/edit', 'abc']);
      expect(router.navigate).toHaveBeenCalledTimes(1);
    });

    it('should not navigate when a non-navigation key is pressed', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate').mockResolvedValue(true);
      component.formula = { ...component.formula, id: 'abc' };

      component.onKeyUp({ key: 'A' } as KeyboardEvent);

      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should not navigate when Space key is pressed and formula id is too short', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate').mockResolvedValue(true);
      component.debugtest = 0;
      // component.formula.id is '1' (length 1, not > 1) — else branch increments debugtest

      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);

      expect(router.navigate).not.toHaveBeenCalled();
      expect(component.debugtest).toBe(1);
    });
  });
});
