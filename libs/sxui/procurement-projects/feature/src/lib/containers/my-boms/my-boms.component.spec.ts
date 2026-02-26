import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { MockComponent } from 'ng-mocks';
import { MyBomsComponent } from './my-boms.component';
import { BomListGridComponent } from '../../components/bom-list-grid/bom-list-grid.component';
import { ProjectsFacade } from "@hcworkspace/shared/platform/projects/data-access";

describe('MyBomsComponent', () => {
  let component: MyBomsComponent;
  let fixture: ComponentFixture<MyBomsComponent>;

  beforeEach(async () => {
    const projectsFacadeStub = <any>{
      resetSelectedProject() {},
    };

    await TestBed.configureTestingModule({
      declarations: [MyBomsComponent, MockComponent(BomListGridComponent)],
      providers: [
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MyBomsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reset selected project', () => {
    const projectsFacadeStub = TestBed.inject(ProjectsFacade);
    spyOn(projectsFacadeStub, 'resetSelectedProject');
    component.ngOnInit();
    expect(projectsFacadeStub.resetSelectedProject).toHaveBeenCalled();
  });
});
