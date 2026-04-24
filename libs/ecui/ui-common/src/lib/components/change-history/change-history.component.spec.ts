import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { ChangeHistoryComponent } from './change-history.component';
import { ChangeFilterComponent } from './change-filter/change-filter.component';
import { ChangeHistoryRowComponent } from './change-history-row/change-history-row.component';
import { ChangeHistoryGroup, ChangeType, DataType } from '@hcworkspace/ecui/utils-common-model';
import { TabsComponent, TabComponent } from '../tabs/tabs.component';
import { ChangeHelper, ChangeModel, HistoryFieldChange } from '@hcworkspace/ecui/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { WaitingTextComponent } from '../waiting-text/waiting-text.component';

export class MyChangeHelper extends ChangeHelper {
    constructor(translation: TranslocoService) {
        super(translation);
    }
    protected createGroups() {
        this.groups.push(new ChangeHistoryGroup('gid', MyChangeHelper.typeId));
        this.groups[0].canFilterByItem = true;
    }
    static typeId = 'typeId';

    static createChangeModel(type: ChangeType) {
      const cm = new ChangeModel();
      cm.dateOfChange = new Date();
      cm.userId = 'userId';
      cm.userName = 'userName';
      cm.changeType = type;
      cm.objectTypeId = MyChangeHelper.typeId;
      cm.objectId = '1';
      return cm;
    }

    static createStringChange(name: string, display: string, v1: string, v2: string) {
      return new HistoryFieldChange({
        fieldName: name,
        fieldDisplayName: display,
        dataType: DataType.String,
        valueToTextMap: [],
        format: ''
      }, v1, v2);
    }
}

describe(ChangeHistoryComponent.name, () => {
    let component: ChangeHistoryComponent;
    let fixture: ComponentFixture<ChangeHistoryComponent>;
    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [
              ChangeHistoryComponent, ChangeFilterComponent, ChangeHistoryRowComponent, TabsComponent, TabComponent, WaitingTextComponent,
              FormsModule,
              RouterTestingModule,
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                  defaultLang: 'en',
                }
              }),
            ],
            providers: [
              provideZoneChangeDetection()
            ]
          }).compileComponents();
    });
    beforeEach(() => {
        fixture = TestBed.createComponent(ChangeHistoryComponent);
        component = fixture.componentInstance;
        component.changeHelper = new MyChangeHelper(undefined);
        fixture.detectChanges();
    });
 
    describe('component creation', () => {
        it('should work', () => { // COVERAGE_ONLY
            expect(component).toBeTruthy();
         
            const cm = MyChangeHelper.createChangeModel(ChangeType.Add);
            cm.baseFieldName = 'code';
            cm.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));
            cm.values.push(MyChangeHelper.createStringChange('description', 'Description', undefined, 'Desc'));
            component.changeHelper.receiveChange(cm);
            fixture.detectChanges();
            component.tabsComp.tabs[0].active = false;
            component.changeHelper.viewChanged.emit([true]);
            component.ngOnDestroy();
        });
    });
});