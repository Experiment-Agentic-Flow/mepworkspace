import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { TranslocoTestingModule } from '@jsverse/transloco';
import { ChangeHistoryGroup } from '@hcworkspace/ecui/utils-common-model';
import { ChangeFilterComponent } from './change-filter.component';
import { SuggestionSelection, NameSearchType } from '../../autoComplete/search-providers';
import { AutoCompleteComponent } from '../../autoComplete/auto-complete.component';
import { TextInputErrorComponent } from '../../textinput/text-input-error/textinput-error.component';
import { TextInputComponent } from '../../textinput/textinput.component';

describe(ChangeFilterComponent.name, () => {
    let component: ChangeFilterComponent;
    let fixture: ComponentFixture<ChangeFilterComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [
              ChangeFilterComponent, AutoCompleteComponent, TextInputErrorComponent, TextInputComponent,
              FormsModule,
              RouterTestingModule,
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
            
            ],
            providers: [
              provideZoneChangeDetection()
            ]
      }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ChangeFilterComponent);
        component = fixture.componentInstance;
        const group = new ChangeHistoryGroup('ch-ei', 'typeId');
        group.filters.push({id: undefined, name: ''});
        group.filters.push({id: '1', name: 'name'});
        component.group = group;
        fixture.detectChanges();
    });
    
    describe('general', () => {
        it('should execute change filter flows when methods are invoked', () => { // COVERAGE_ONLY
            expect(component).toBeTruthy();
            expect(component.group.ascending).toBeTruthy();

            const ss = new SuggestionSelection();
            ss.suggestion = new NameSearchType<{id: string, name: string}>({id: '1', name: 'name'});
            component.onFilterSelected(ss);

            component.toggleSortDirection(true);
            component.toggleSortDirection(false);
            
            component.filterLogic.value = 'name';
            component.onSuggestionEntered(component.group.id);

            component.filterLogic.value = 'id';
            component.onSuggestionEntered(component.group.id);

            ss.suggestion = new NameSearchType<{id: string, name: string}>({id: undefined, name: ''});
            component.onFilterSelected(ss);
            component.filterLogic.value = '';
            component.onSuggestionEntered(component.group.id);
        });
    });
});