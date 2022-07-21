import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ChangeHistoryGroup } from '@hcworkspace/ecui/utils-common';
import { ChangeFilterComponent } from './change-filter.component';
import { SuggestionSelection, NameSearchType } from '../../autoComplete/search-providers';
import { AutoCompleteComponent } from '../../autoComplete/auto-complete.component';

describe(ChangeFilterComponent.name, () => {
    let component: ChangeFilterComponent;
    let fixture: ComponentFixture<ChangeFilterComponent>;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [
              FormsModule,
              MatIconModule,
              RouterTestingModule,
              TranslocoTestingModule
            ],
            declarations: [ChangeFilterComponent, AutoCompleteComponent],
            providers: [
              { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
            ]
          }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ChangeFilterComponent);
        component = fixture.componentInstance;
        const group = new ChangeHistoryGroup('ch-ei', 'typeId');
        group.filters.push({id: undefined, name: ''});
        group.filters.push({id: '1', name: 'name'});
        component.group = group;
        fixture.detectChanges();
    });
    
    it('should work', () => {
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