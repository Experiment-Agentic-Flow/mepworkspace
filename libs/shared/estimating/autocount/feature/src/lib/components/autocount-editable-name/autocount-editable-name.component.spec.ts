import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepEditableFieldComponent } from '@hcworkspace/shared/user-interface/mep-editable-field';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { AutoCountEditableNameComponent } from './autocount-editable-name.component';

describe('AutoCountEditableNameComponent', () => {
  let autocountFacade: AutocountFacade;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    await TestBed.configureTestingModule({
      declarations: [],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MepEditableFieldComponent,
        AutoCountEditableNameComponent,
      ],
      providers: [{ provide: AutocountFacade, useValue: autocountFacade }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  let component: AutoCountEditableNameComponent;
  let fixture: ComponentFixture<AutoCountEditableNameComponent>;

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent(requiredInputs: { search: SearchResult; primarySearchId: string }) {
    fixture = TestBed.createComponent(AutoCountEditableNameComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('search', requiredInputs.search);
    fixture.componentRef.setInput('primarySearchId', requiredInputs.primarySearchId);

    fixture.detectChanges();
    return component;
  }

  describe('searchName', () => {
    it('should set searchName from input search', () => {
      createComponent({ search: { name: 'Test Name' } as SearchResult, primarySearchId: 'test-id' });

      expect(component.searchName()).toEqual('Test Name');
    });

    it('should be undefined if search input is not set', () => {
      createComponent({ search: undefined, primarySearchId: undefined });

      expect(component.searchName()).toEqual(undefined);
    });
  });

  describe('onSaveSearchName', () => {
    it('should save a primary search name', () => {
      const primarySearchId = 'search-id';
      const search = { searchId: primarySearchId, name: 'Old Test Name' } as SearchResult;
      createComponent({ search, primarySearchId });

      component.onSaveSearchName('New Test Name');

      expect(autocountFacade.patchSearch).toHaveBeenCalledWith(primarySearchId, {
        name: 'New Test Name',
      });
      expect(autocountFacade.patchSubSearch).not.toHaveBeenCalled();
    });

    it('should save a secondary search name', () => {
      const primarySearchId = 'primary-search-id';
      const search = { searchId: 'secondary-search-id', name: 'Old Test Name' } as SearchResult;
      createComponent({ search, primarySearchId });

      component.onSaveSearchName('New Test Name');

      expect(autocountFacade.patchSubSearch).toHaveBeenCalledWith(primarySearchId, search.searchId, {
        name: 'New Test Name',
      });
    });

    it('should not save if input value is not changed', () => {
      const primarySearchId = 'search-id';
      const search = { searchId: primarySearchId, name: 'Old Test Name' } as SearchResult;
      createComponent({ search, primarySearchId });

      component.onSaveSearchName('Old Test Name');

      expect(autocountFacade.patchSearch).not.toHaveBeenCalled();
      expect(autocountFacade.patchSubSearch).not.toHaveBeenCalled();
    });
  });
});
