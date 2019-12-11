/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IssueOverviewComponent } from './issue-overview.component';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { PipeTransform, Pipe } from '@angular/core';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { IssueUIState } from '../../+state/issue-ui.states';
import { DisplayIssue, IssueType } from '../../models/display-issue';
import { OnDisplayIssueDoubleClick, OnDisplayIssueClick } from '../../+state/issue-ui.actions';
import { LocalTranslateLoaderFactory } from '../../shared-issue-ui.module';
import { IssueController } from '../../controllers/issue-controller';
import { Issue } from '../../models/issue';
import { IssueDefinition } from '../../models/issue-definition';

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
            imports: [DxDataGridModule, TranslateModule.forRoot({
              loader: {
                provide: TranslateLoader,
                useFactory: LocalTranslateLoaderFactory,
                deps: []
              }
            })],
            providers: [
              { provide: IssueController, useClass: IssueControllerMock },
              provideMockStore({ initialState })
            ],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(IssueOverviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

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

    const expectedDisplayissue: DisplayIssue = {
        uniqueId: 1,
        description: 'test',
        longName: 'test',
        name: 't',
        type: IssueType.Error,
         affectedEntities: ''
    };

    it('On IssueDoubleclick should dispatch OnDisplayIssueDoubleClick', () => {
        // Arrange
        const store: Store<IssueUIState> = TestBed.get(Store);
        const spy = spyOn(store, 'dispatch').withArgs(OnDisplayIssueDoubleClick({displayIssue: expectedDisplayissue})).and.callThrough();

        // Act
        component.onIssueDoubleClick({rowType: 'data', data: expectedDisplayissue});

        // Assert
        expect(spy).toHaveBeenCalledTimes(1);
    });

    it('On IssueDoubleclick should not dispatch OnDisplayIssueDoubleClick with no rowdata', () => {
        // Arrange
        const store: Store<IssueUIState> = TestBed.get(Store);
        const spy = spyOn(store, 'dispatch').withArgs(OnDisplayIssueDoubleClick({displayIssue: expectedDisplayissue})).and.callThrough();

        // Act
        component.onIssueDoubleClick({rowType: '-', data: expectedDisplayissue});

        // Assert
        expect(spy).not.toHaveBeenCalled();
    });

    it('On issueClick should dispatch OnDisplayIssueClick', () => {
        // Arrange
        const store: Store<IssueUIState> = TestBed.get(Store);
        const dispatchSpy =
        spyOn(store, 'dispatch').withArgs(OnDisplayIssueClick({displayIssue: expectedDisplayissue})).and.callThrough();
        const p: any & Promise<any> = [expectedDisplayissue];
        spyOn(component.dataGrid.instance, 'getSelectedRowsData').and.returnValue(p);

        // Act
        component.onIssueClick();

        // Assert
        expect(dispatchSpy).toHaveBeenCalled();
    });

    it('On issueClick should dispatch do nothing with undefined displayIssue ', () => {
        // Arrange
        const store: Store<IssueUIState> = TestBed.get(Store);
        const dispatchSpy =
        spyOn(store, 'dispatch').withArgs(OnDisplayIssueClick({displayIssue: undefined})).and.callThrough();
        const p: any & Promise<any> = [undefined];
        spyOn(component.dataGrid.instance, 'getSelectedRowsData').and.returnValue(p);

        // Act
        component.onIssueClick();

        // Assert
        expect(dispatchSpy).not.toHaveBeenCalled();
    });


});

@Pipe({ name: 'translate' })
export class TranslatePipeMock implements PipeTransform {
    public name = 'translate';

    public transform(query: string, ...args: any[]): any {
        return query;
    }
}

class IssueControllerMock extends IssueController {
  getIssues(page: number): Issue[] {
      return null;
  }
  getIssueDefinitions(page: number): IssueDefinition[] {
      return null;
  }
  getAffectedEntityDisplayName(issue: Issue): string {
      return '';
  }
  onClick(issue: Issue): void {

  }
  onDoubleClick(issue: Issue): void {

  }
}
