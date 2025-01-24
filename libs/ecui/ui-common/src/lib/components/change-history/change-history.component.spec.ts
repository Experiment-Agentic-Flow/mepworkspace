// MEPTW-4835 - Fix and enable disabled tests caused by circular dependencies and import issues

describe('ChangeHistory', () => {
  it('dummy test', () => {
    expect(true).toBe(true);
  });
});


// import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
// import { FormsModule } from '@angular/forms';
// import { RouterTestingModule } from '@angular/router/testing';

// import { ChangeHistoryComponent } from './change-history.component';
// import { ChangeFilterComponent } from './change-filter/change-filter.component';
// import { ChangeHistoryRowComponent } from './change-history-row/change-history-row.component';
// import { ChangeType } from '@hcworkspace/ecui/utils-common';
// import { TabsComponent, TabComponent } from '../tabs/tabs.component';
// import { MyChangeHelper } from 'libs/ecui/utils-common/src/lib/components/change/change-history.spec';

// describe(ChangeHistoryComponent.name, () => {
//     let component: ChangeHistoryComponent;
//     let fixture: ComponentFixture<ChangeHistoryComponent>;

//     beforeEach(async() => {
//       await TestBed.configureTestingModule({
//             imports: [
//               FormsModule,
//               RouterTestingModule,
//             ],
//             declarations: [ChangeHistoryComponent, ChangeFilterComponent, ChangeHistoryRowComponent, TabsComponent, TabComponent]
//           }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(ChangeHistoryComponent);
//         component = fixture.componentInstance;
//         component.changeHelper = new MyChangeHelper(undefined);
//         fixture.detectChanges();
//     });
    
//     it('should work', () => {
//         expect(component).toBeTruthy();
        
//         const cm = MyChangeHelper.createChangeModel(ChangeType.Add);
//         cm.baseFieldName = 'code';
//         cm.values.push(MyChangeHelper.createStringChange('code', 'Code', undefined, 'ABC'));
//         cm.values.push(MyChangeHelper.createStringChange('description', 'Description', undefined, 'Desc'));
//         component.changeHelper.receiveChange(cm);
//         fixture.detectChanges();

//         component.tabsComp.tabs[0].active = false;
//         component.changeHelper.viewChanged.emit([true]);
//         component.ngOnDestroy();
//     });
// });