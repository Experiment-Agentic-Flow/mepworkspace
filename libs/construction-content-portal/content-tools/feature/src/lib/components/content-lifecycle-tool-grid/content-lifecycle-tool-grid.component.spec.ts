import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentLifecycleToolGridComponent } from './content-lifecycle-tool-grid.component';

describe('ContentLifecycleToolGridComponent', () => {
  let component: ContentLifecycleToolGridComponent;
  let fixture: ComponentFixture<ContentLifecycleToolGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ContentLifecycleToolGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ContentLifecycleToolGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('', () => {
    const cases = [
      {
        event: { value: true },
        cellData: {
          data: {
            id: 1,
            parentId: 1,
            name: 'Manufacturer 1',
            softDelete: true,
            disconnected: false,
            disabled: true,
            changeStatus: false,
            isType: 'manufacturer',
          },
        },
      },
      {
        event: { value: true },
        cellData: {
          data: {
            id: 2,
            parentId: 1,
            name: 'Manufacturer 2',
            softDelete: true,
            disconnected: false,
            disabled: true,
            changeStatus: false,
            isType: 'product',
          },
        },
      },
      {
        event: { value: true },
        cellData: {
          data: {
            id: 14,
            parentId: 13,
            mfrId: 12,
            name: 'Component 1',
            softDelete: true,
            disconnected: false,
            disabled: true,
            changeStatus: false,
            isType: 'component',
          },
        },
      },
    ];
    cases.forEach((c) => {

      it('', () => {
        component.treeList = <any>{
          instance: {
            refresh() {},
          },
        };
        spyOn(component.treeList.instance, 'refresh');
        spyOn(component, 'onToggleSoftDelete').and.callThrough();
        component.onToggleSoftDelete(c.event, c.cellData);
        expect(component.onToggleSoftDelete).toHaveBeenCalled();
      });

      it('', () => {
        component.treeList = <any>{
          instance: {
            refresh() {},
          },
        };
        spyOn(component.treeList.instance, 'refresh');
        spyOn(component, 'onToggleDisconnected').and.callThrough();
        component.onToggleDisconnected(c.event, c.cellData);
        expect(component.onToggleDisconnected).toHaveBeenCalled();
      });

      it('', () => {
        component.treeList = <any>{
          instance: {
            refresh() {},
          },
        };
        spyOn(component.treeList.instance, 'refresh');
        spyOn(component, 'onToggleDisabled').and.callThrough();
        component.onToggleDisabled(c.event, c.cellData);
        expect(component.onToggleDisabled).toHaveBeenCalled();
      });
    });
  });
});
