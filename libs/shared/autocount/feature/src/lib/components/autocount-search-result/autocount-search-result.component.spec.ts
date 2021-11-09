import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { AutoCountSearchResultComponent } from './autocount-search-result.component';

describe('AutoCountSearchResultComponent', () => {
  let component: AutoCountSearchResultComponent;
  let fixture: ComponentFixture<AutoCountSearchResultComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AutoCountSearchResultComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCountSearchResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onClose', () => {
    it('should emit close', () => {
      const closedSpy = spyOn(component.close, 'emit');

      component.onClose();

      expect(closedSpy).toHaveBeenCalled();
    });
  });

  describe('init', () => {
    let searchResult: SearchResult;
    beforeEach(() => {
      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '08.11.2021',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
      };
    });

    it('should set selected search result', () => {
      component.init(searchResult);

      expect(component.searchResult).toEqual(searchResult);
    });

    it('should set date as valid', () => {
      component.init(searchResult);

      expect(component.isValidDate).toEqual(true);
    });

    [null, undefined, '', '_test_'].forEach((value) =>
      it('should set date as invalid', () => {
        searchResult.startDate = value;
        component.init(searchResult);
        expect(component.isValidDate).toBeFalsy();
      })
    );
  });
});
