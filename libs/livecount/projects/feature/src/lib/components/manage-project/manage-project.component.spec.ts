import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { ManageProjectComponent } from './manage-project.component';

describe('ManageProjectComponent', () => {
  let component: ManageProjectComponent;
  let fixture: ComponentFixture<ManageProjectComponent>;
  let router: Router;

  beforeEach(async () => {
    router = MockService(Router);
    spyOnAllFunctions(router);

    await TestBed.configureTestingModule({
      declarations: [ManageProjectComponent],
      providers: [{ provide: Router, useValue: router },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ManageProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('onCloseManageProjectPopup()', () => {
    it('should remove outlet route', () => {
      createComponent().onCloseManageProjectPopup();

      expect(router.navigate).toHaveBeenCalledExactlyOnceWith([{ outlets: { aux: null } }], { replaceUrl: true });
    });
  });
});
