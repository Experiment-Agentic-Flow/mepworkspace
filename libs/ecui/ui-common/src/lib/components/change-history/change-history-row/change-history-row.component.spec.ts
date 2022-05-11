import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ChangeHistoryRowComponent } from './change-history-row.component';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { ChangeType, UtilsCommonModule } from '@hcworkspace/ecui/utils-common'; 
import { ChangeHistoryRow, ChangeHistoryRowEntry } from './change-history-row'; 
 
describe(ChangeHistoryRowComponent.name, () => { 
    let component: ChangeHistoryRowComponent; 
    let fixture: ComponentFixture<ChangeHistoryRowComponent>; 
 
    beforeEach(waitForAsync(() => { 
        TestBed.configureTestingModule({ 
            imports: [ 
              FormsModule, 
              MatIconModule, 
              RouterTestingModule, 
              TranslocoTestingModule, 
              UtilsCommonModule 
            ], 
            declarations: [ChangeHistoryRowComponent], 
            providers: [ 
              { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } } 
            ] 
          }).compileComponents(); 
    })); 
 
    beforeEach(() => { 
        fixture = TestBed.createComponent(ChangeHistoryRowComponent); 
        component = fixture.componentInstance; 
         
        fixture.detectChanges(); 
    }); 
     
    it('should work', () => { 
        expect(component).toBeTruthy(); 
 
        let row = new ChangeHistoryRow(); 
        row.changeType = ChangeType.Update; 
        row.baseEntry = new ChangeHistoryRowEntry('Code', 'ABC', 'DEF'); 
        component.change = row; 
        expect(component.expandPaddingTop).toBe('12px'); 
        expect(component.valuesHtml).toBeDefined(); 
 
        row = new ChangeHistoryRow(); 
        row.rowTitle = 'Item'; 
        row.changeType = ChangeType.Add; 
        row.baseEntry = new ChangeHistoryRowEntry('Code', 'ABC', 'DEF'); 
        component.change = row; 
        expect(component.expandPaddingTop).toBe('22px'); 
        expect(component.changePartMaxLength).toBe('220px'); 
 
        row = new ChangeHistoryRow(); 
        row.changeType = ChangeType.Update; 
        row.rowTitle = 'Item'; 
        component.change = row; 
        expect(component.expandPaddingTop).toBe('12px'); 
 
        component.change = undefined; 
        expect(component.change).toBeDefined(); 
    }); 
});