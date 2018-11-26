import { async, TestBed } from '@angular/core/testing';
import { ItemModule } from './item.module';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DevExtremeModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '@hcworkspace/material';

describe('ItemModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ItemModule, CommonModule,
        RouterModule,
        DevExtremeModule,
        NgSelectModule, FormsModule, MaterialModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ItemModule).toBeDefined();
  });
});
