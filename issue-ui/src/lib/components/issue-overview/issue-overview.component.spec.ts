/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IssueOverviewComponent } from './issue-overview.component';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { PipeTransform, Pipe } from '@angular/core';
import { StoreModule, Store } from '@ngrx/store';
import { reducerIssueUI } from '../../+state/issue-ui.reducers';
import { BehaviorSubject, Observable } from 'rxjs';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { IssueUIState } from '../../+state/issue-ui.states';
import { DisplayIssueMapping } from '../../services/display-issue-mapping.service';

describe('IssueOverviewComponent', () => {
    let component: IssueOverviewComponent;
    let fixture: ComponentFixture<IssueOverviewComponent>;

    const initialState: any = {
        IssueUi: {
            issues: [], issueDefinitions: [], entityDisplayNames: []
        }
    };
    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [IssueOverviewComponent, TranslatePipeMock],
            imports: [DxDataGridModule],
            providers: [provideMockStore({ initialState })],
        })
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(IssueOverviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('Should dispatch store when loading more issues', () => {
        const store: Store<IssueUIState> = TestBed.get(Store);
        const spy = spyOn(store, 'dispatch').and.callThrough();

        component.loadMoreIssues();

        expect(spy).toHaveBeenCalledTimes(1);

        it('should add title to data row', () => {
            // Arrange
            const longName = 'TestName';
            const eventData = { data: { longName }, rowType: 'data', rowElement: { title: '' } };

            // Act
            component.onRowPrepared(eventData);

            // Assert
            expect(eventData.rowElement.title).toBe(longName);
        });

        it('should not add title to non data rows', () => {
            // Arrange
            const eventData = { data: { longName: 'TestName', rowType: 'header' }, rowElement: { title: 'default' } };

            // Act
            component.onRowPrepared(eventData);

            // Assert
            expect(eventData.rowElement.title).toBe('default');
        });

        it('should toggle extended data panel', () => {
            // Arrange
            const detectChangesSpy = spyOn((component as any).cd, 'detectChanges');
            const repaintSpy = spyOn(component.dataGrid.instance, 'repaint');

            // Act
            const isExpanded = component.showExtendedInformation;
            component.onExtendedInfoClick();

            // Assert
            expect(component.showExtendedInformation).toBe(!isExpanded);
            expect(detectChangesSpy).toHaveBeenCalled();
            expect(repaintSpy).toHaveBeenCalled();
        });
    });

    @Pipe({ name: 'translate' })
    export class TranslatePipeMock implements PipeTransform {
        public name = 'translate';

        public transform(query: string, ...args: any[]): any {
            return query;
        }
    }

