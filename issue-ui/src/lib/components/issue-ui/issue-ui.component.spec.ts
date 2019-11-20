/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IssueUiComponent } from './issue-ui.component';
import { IssueOverviewComponent } from './../issue-overview/issue-overview.component';
import { FooterComponent } from './../footer/footer.component';
import { HeaderComponent } from './../header/header.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { DxDataGridModule, DevExtremeModule } from 'devextreme-angular';
import { TranslateModule, TranslateLoader, TranslateFakeLoader, TranslateService } from '@ngx-translate/core';
import { provideMockStore } from '@ngrx/store/testing';
import { IssueController } from '../../controllers/issue-controller';
import { Issue } from '../../models/issue';
import { IssueDefinition } from '../../models/issue-definition';

describe('IssueUiComponent', () => {
  let component: IssueUiComponent;
  let fixture: ComponentFixture<IssueUiComponent>;
  const initialState: any = {
    IssueUi: {
      issues: [], issueDefinitions: [], entityDisplayNames: []
    }
  };


  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IssueUiComponent, HeaderComponent, FooterComponent, IssueOverviewComponent],
      imports: [ DevExtremeModule,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: TranslateFakeLoader }
        })],
      providers: [
        { provide: IssueController, useClass: IssueControllerMock },
        provideMockStore({ initialState })
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IssueUiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Default language should be set to english', () => {
    // Arrange
    const translateService = fixture.debugElement.injector.get(TranslateService);
    const translationSpy = spyOn(translateService, 'setDefaultLang');

    // Act
    component.ngOnInit();

    // Assert
    expect(translationSpy).toHaveBeenCalledWith('en');
  });
});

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
