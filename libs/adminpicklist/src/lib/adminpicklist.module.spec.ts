import { async, TestBed } from '@angular/core/testing';
import { AdminpicklistModule } from './adminpicklist.module';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DevExtremeModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';

describe('AdminpicklistModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule,
        RouterModule,
        DevExtremeModule,
        NgSelectModule, FormsModule,AdminpicklistModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(AdminpicklistModule).toBeDefined();
  });
});
