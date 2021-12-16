import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxListTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';

import { AutocountRepeatSearchComponent } from './autocount-repeat-search.component';

describe('AutocountRepeatSearchComponent', () => {
  let component: AutocountRepeatSearchComponent;
  let fixture: ComponentFixture<AutocountRepeatSearchComponent>;
  let autocountFacade: AutocountFacade;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    await TestBed.configureTestingModule({
      declarations: [AutocountRepeatSearchComponent, DxListTestDoubleComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutocountRepeatSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCancel', () => {
    it('should emit close', () => {
      const cancelSpy = spyOn(component.close, 'emit');

      component.onCancel();

      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onSearch', () => {
    it('should emit close', () => {
      const cancelSpy = spyOn(component.close, 'emit');

      component.onSearch();

      expect(cancelSpy).toHaveBeenCalled();
    });
  });
});
