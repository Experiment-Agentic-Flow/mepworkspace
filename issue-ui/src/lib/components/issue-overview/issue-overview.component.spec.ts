/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IssueOverviewComponent } from './issue-overview.component';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { PipeTransform, Pipe } from '@angular/core';

describe('IssueOverviewComponent', () => {
  let component: IssueOverviewComponent;
  let fixture: ComponentFixture<IssueOverviewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IssueOverviewComponent, TranslatePipeMock ],
      imports: [ DxDataGridModule ]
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
