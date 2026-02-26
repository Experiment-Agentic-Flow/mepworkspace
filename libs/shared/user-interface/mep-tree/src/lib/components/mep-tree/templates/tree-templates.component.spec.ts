/* tslint:disable:no-unused-variable */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TreeTemplatesComponent } from './tree-templates.component';

describe('TreeTemplatesComponent', () => {
  let component: TreeTemplatesComponent;
  let fixture: ComponentFixture<TreeTemplatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideZoneChangeDetection()
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule],
      declarations: [TreeTemplatesComponent],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TreeTemplatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
