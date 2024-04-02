import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AssemblyBuilderComponent } from './assembly-builder.component';

describe('AssemblyBuilderComponent', () => {
  let component: AssemblyBuilderComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AssemblyBuilderComponent],
    });
    component = TestBed.createComponent(AssemblyBuilderComponent).componentInstance;
  });

  it('should navigate to ASSEMBLIES when there are no unsaved changes', () => {
    spyOn(component.router, 'navigate');

    component.assemblyItems = [{ id: 1, name: 'Item 1' }];
    component.trackingItems = [{ id: 1, name: 'Item 1' }];
    component.assemblyName = 'Assembly';
    component.trackingAssemblyName = 'Assembly';

    component.onCloseAssembly();

    expect(component.router.navigate).toHaveBeenCalledWith(['ASSEMBLIES']);
  });

  it('should show dialog and navigate to ASSEMBLIES when there are unsaved changes and user chooses to leave', () => {
    spyOn(component.router, 'navigate');
    spyOn(component.mepDialogService, 'customDialog').and.returnValue(true);

    component.assemblyItems = [{ id: 1, name: 'Item 1' }];
    component.trackingItems = [{ id: 2, name: 'Item 2' }];
    component.assemblyName = 'Assembly';
    component.trackingAssemblyName = 'Assembly';

    component.onCloseAssembly();

    expect(component.mepDialogService.customDialog).toHaveBeenCalled();
    expect(component.router.navigate).toHaveBeenCalledWith(['ASSEMBLIES']);
  });

  it('should show dialog and stay on the current page when there are unsaved changes and user chooses to stay', () => {
    spyOn(component.router, 'navigate');
    spyOn(component.mepDialogService, 'customDialog').and.returnValue(false);

    component.assemblyItems = [{ id: 1, name: 'Item 1' }];
    component.trackingItems = [{ id: 2, name: 'Item 2' }];
    component.assemblyName = 'Assembly';
    component.trackingAssemblyName = 'Assembly';

    component.onCloseAssembly();

    expect(component.mepDialogService.customDialog).toHaveBeenCalled();
    expect(component.router.navigate).not.toHaveBeenCalled();
  });
});