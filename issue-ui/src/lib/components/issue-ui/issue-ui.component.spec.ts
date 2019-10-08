/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IssueUiComponent } from './issue-ui.component';
import { IssueOverviewComponent } from './../issue-overview/issue-overview.component';
import { FooterComponent } from './../footer/footer.component';
import { HeaderComponent } from './../header/header.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { DxDataGridModule } from 'devextreme-angular';
import { TranslateModule, TranslateLoader, TranslateFakeLoader, TranslateService } from '@ngx-translate/core';

describe('IssueUiComponent', () => {
  let component: IssueUiComponent;
  let fixture: ComponentFixture<IssueUiComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IssueUiComponent, HeaderComponent, FooterComponent, IssueOverviewComponent],
      imports: [ DxButtonModule, DxDataGridModule,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: TranslateFakeLoader }
        })],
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
