import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { DerivedHeaderGridComponent } from './derived-header-grid.component';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('DerivedHeaderGridComponent', () => {
  let component: DerivedHeaderGridComponent;
  let fixture: ComponentFixture<DerivedHeaderGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoLocaleModule.forRoot()
      ],
      declarations: [DerivedHeaderGridComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(DerivedHeaderGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reoader the derived header grid', () => {
    component.derivedHeader = [
      {
        derivedHeaderName: 'Attribute Name 1',
        derivedHeaderValue: 'ANSI Code,Amperage Rating',
        id: 1,
      },
      {
        derivedHeaderName: 'Attribute Name 2',
        derivedHeaderValue: 'ANSI Code,Amperage Rating',
        id: 2,
      },
      {
        derivedHeaderName: 'Attribute Name 3',
        derivedHeaderValue: 'ANSI Code,Amperage Rating',
        id: 3,
      },
    ];
    const componentStub = {
      component: {
        getVisibleRows() {
          return [{ data: { id: 'destFolderId' } }, { data: { id: 'otherFolder' } }];
        },
      },
      itemData: {
        derivedHeaderName: 'Attribute Name 3',
        derivedHeaderValue: 'ANSI Code,Amperage Rating',
        id: 3,
      },
      toIndex: 1,
    };
    spyOn(component, 'onReorderDerivedHeader').and.callThrough();
    component.onReorderDerivedHeader(componentStub);
    expect(component.onReorderDerivedHeader).toHaveBeenCalled();
  });
});
