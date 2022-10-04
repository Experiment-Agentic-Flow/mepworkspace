import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormulaRowComponent } from './formula-row.component';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { FormulaService, FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Router } from '@angular/router';
import { MoreKeys, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FormulaMetaData } from '@hcworkspace/ecui/twine-persist';
import { MockMatIconComponent } from '../edit-formula/edit-formula.component.spec';

export const formulaServiceStub = <any>{
  getFormulas() { return of([]); },
  add(item: any) { return of(item); },
  delete(id: string) { return of(true); }
};
export const formulaRepositoryStub = <any>{
  getFormulas() { return of([]); },
  add(item: any) { return of(item); },
  delete(id: string) { return of(true); },
  reset() {} 
};

describe('FormulaRowComponent', () => {
  let component: FormulaRowComponent;
  let fixture: ComponentFixture<FormulaRowComponent>;
  const formulaMetaDataEmpty = new FormulaMetaData();
    
  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [
        FormulaRowComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/formulas' } },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub }
      ]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormulaRowComponent);
    component = fixture.componentInstance;

    component.allFormulas = [{ id: '1', name: 'Area', isDeleted: false, formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width', unit: 'sqft', variables: [] },
                             { id: '2', name: 'Volume', isDeleted: false, formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width * Height', unit: 'cuyd', variables: [] }];
    component.formula = component.allFormulas[0];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should delete formula from menu item', () => {
    const spy = spyOn(component,'showSnackbar');
    const formula = component.allFormulas[0];
    component.onMoreMenuItem(MoreKeys.Delete, formula)

    //TODO: update expect after adding code that actually deletes

    expect(component).toBeTruthy();
    expect(spy).toHaveBeenCalled();
  });

  it('should edit formula from menu item', () => {
    //delete globalThis.twine;
    const formula = component.allFormulas[0];
    component.onMoreMenuItem(MoreKeys.Edit, formula)

    //globalThis.twine = {};
    component.onMoreMenuItem(MoreKeys.Edit, formula)

    expect(component).toBeTruthy();
  });

  it('should not handle fake menu item', () => {
    const formula = component.allFormulas[0];
    component.onMoreMenuItem("fake menu item for code coverage else branch", formula)

    expect(component).toBeTruthy();
  });

  it('should navigate to edit by key', () => {
    component.debugtest = 0;

    //navigate
    let event = {key: KeyboardEventKey.Space};
    component.onKeyUp(event as KeyboardEvent);
    event = {key: KeyboardEventKey.Enter};
    component.onKeyUp(event as KeyboardEvent);

    //no navigate
    let eventA = {key: "A"};
    component.onKeyUp(eventA as KeyboardEvent);

    expect(component.debugtest).toBe(2);
  });

});
