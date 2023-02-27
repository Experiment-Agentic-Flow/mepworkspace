/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { TreeTemplatesComponent } from './tree-templates.component'
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('TreeTemplatesComponent', () => {
  let component: TreeTemplatesComponent;
  let fixture: ComponentFixture<TreeTemplatesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule ],
      declarations: [ TreeTemplatesComponent ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]

    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TreeTemplatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
