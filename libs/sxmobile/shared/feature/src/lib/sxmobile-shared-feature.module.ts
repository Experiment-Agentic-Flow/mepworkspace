import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CheckboxDropdownComponent } from './components/checkbox-dropdown/checkbox-dropdown.component';
import { CounterButtonComponent } from './components/counter-button/counter-button.component';
import { SwitcherComponent } from './components/switcher/switcher.component';
import { ToggleButtonComponent } from './components/toggle-button/toggle-button.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { BasePopupComponent } from './components/popups/base-popup/base-popup.component';
import { DefaultPopupComponent } from './components/popups/default-popup/default-popup.component';
import { DefaultPopupTitleComponent } from './components/popups/default-popup/default-popup-title/default-popup-title.component';
import { DefaultPopupFooterComponent } from './components/popups/default-popup/default-popup-footer/default-popup-footer.component';
import { SortButtonComponent } from './components/sort-button/sort-button.component';
import { SubheaderComponent } from './components/subheader/subheader.component';
import { ButtonComponent } from './components/button/button.component';
import { CheckboxAccordionComponent } from './components/checkbox-accordion/checkbox-accordion.component';
import { DxToastModule } from 'devextreme-angular';
import { CustomToastComponent } from './components/custom-toast/custom-toast.component';
import { SkeletonImageLoaderComponent } from './components/skeleton-image-loader/skeleton-image-loader.component';
import { CheckmarkListItemComponent } from './components/checkmark-list-item/checkmark-list-item.component';
import { DrowpdownComponent } from './components/dropdown/dropdown.component';

@NgModule({
  imports: [
    CommonModule,
    DxButtonModule,
    DxToastModule,
    FormsModule,
    SharedUserInterfaceMepSpinnerModule,
    DxPopupModule,
    ReactiveFormsModule,
  ],
  declarations: [
    CheckboxDropdownComponent,
    CounterButtonComponent,
    SwitcherComponent,
    ToggleButtonComponent,
    BasePopupComponent,
    DefaultPopupComponent,
    DefaultPopupTitleComponent,
    DefaultPopupFooterComponent,
    SortButtonComponent,
    SubheaderComponent,
    ButtonComponent,
    CheckboxAccordionComponent,
    CustomToastComponent,
    SkeletonImageLoaderComponent,
    CheckmarkListItemComponent,
    DrowpdownComponent
  ],
  exports: [
    CheckboxDropdownComponent,
    CounterButtonComponent,
    SwitcherComponent,
    ToggleButtonComponent,
    DefaultPopupComponent,
    DefaultPopupFooterComponent,
    SortButtonComponent,
    SubheaderComponent,
    ButtonComponent,
    CheckboxAccordionComponent,
    CustomToastComponent,
    SkeletonImageLoaderComponent,
    CheckmarkListItemComponent,
    DrowpdownComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SxmobileSharedFeatureModule {}
