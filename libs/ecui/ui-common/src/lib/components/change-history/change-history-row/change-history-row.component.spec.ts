import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { TranslocoTestingModule } from '@jsverse/transloco';
import { ChangeHistoryRowComponent } from './change-history-row.component';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common'; 
import { ChangeType, ChangeHistoryRow, ChangeHistoryRowEntry } from '@hcworkspace/ecui/utils-common-model'; 
 
describe(ChangeHistoryRowComponent.name, () => { 
    let component: ChangeHistoryRowComponent; 
    let fixture: ComponentFixture<ChangeHistoryRowComponent>; 
 
    beforeEach(async() => { 
      await TestBed.configureTestingModule({ 
            imports: [ 
              ChangeHistoryRowComponent,
              FormsModule, 
              RouterTestingModule, 
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
              
              UtilsCommonModule 
            ],
            providers: [
              provideZoneChangeDetection()
            ]
          }).compileComponents(); 
    }); 
 
    beforeEach(() => { 
        fixture = TestBed.createComponent(ChangeHistoryRowComponent); 
        component = fixture.componentInstance;
    }); 

    describe('changeHistoryRow', () => {
      it('should update padding and max length when changeHistoryRow is set', () => { 
          expect(component).toBeTruthy(); 
   
          let row = new ChangeHistoryRow(); 
          row.changeType = ChangeType.Update; 
          row.baseEntry = new ChangeHistoryRowEntry('Code', 'ABC', 'DEF'); 
          component.changeHistoryRow = row;
          fixture.detectChanges();
          expect(component['expandPaddingTop']).toBe('12px'); 
   
          row = new ChangeHistoryRow(); 
          row.rowTitle = 'Item'; 
          row.changeType = ChangeType.Add; 
          row.baseEntry = new ChangeHistoryRowEntry('Code', 'ABC', 'DEF'); 
          component.changeHistoryRow = row;
          fixture.detectChanges();
          expect(component['expandPaddingTop']).toBe('22px'); 
          expect(component['changePartMaxLength']).toBe('220px'); 
   
          row = new ChangeHistoryRow(); 
          row.changeType = ChangeType.Update; 
          row.rowTitle = 'Item'; 
          component.changeHistoryRow = row;
          fixture.detectChanges();
          expect(component['expandPaddingTop']).toBe('12px');
      }); 
    });
});