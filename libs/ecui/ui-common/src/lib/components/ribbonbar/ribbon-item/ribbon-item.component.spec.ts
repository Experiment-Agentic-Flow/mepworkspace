import { Type } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UiCommonModule } from '../../../ui-common.module';
import { EsRibbonCommandTypes, RibbonButtonCommand } from '../ribbon-commands';
import { RibbonItemComponent } from './ribbon-item.component';

describe(RibbonItemComponent.name, () => {
  let component: RibbonItemComponent;
  let fixture: ComponentFixture<RibbonItemComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [UiCommonModule],
      declarations: []
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RibbonItemComponent);
    component = fixture.componentInstance;
    component.data = new RibbonButtonCommand('item', null);
    fixture.detectChanges();
  });

  it('should create', () => {
    const type: Type<string> = null;
    RibbonItemComponent.register('type', type);
    RibbonItemComponent.register(EsRibbonCommandTypes.Button, String);
    expect(component).toBeTruthy();
  });

  it('if data is undefined, ngOninit should throw error', () => {
    component.data = undefined;
    expect(() => component.ngOnInit()).toThrowError();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
