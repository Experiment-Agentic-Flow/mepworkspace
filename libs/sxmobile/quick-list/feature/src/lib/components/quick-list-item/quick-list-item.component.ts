import {
  AfterViewChecked,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Subject } from 'rxjs';
import { CustomToastTypesEnum, ProcurementProject, ProductItem, QuantityUom } from '@hcworkspace/sxmobile/shared/model';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { CustomToastControlService } from '@hcworkspace/sxmobile/shared/feature';

@Component({
  selector: 'mep-quick-list-item',
  templateUrl: './quick-list-item.component.html',
  styleUrl: './quick-list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class QuickListItemComponent implements AfterViewChecked, OnDestroy {
  @ViewChild('editIconEl') editIconEl!: ElementRef;
  @ViewChild('editNameInput') editNameInput!: ElementRef;

  @Input() selectedProject: ProcurementProject;
  private _productItem: ProductItem;
  isEditing = false;
  isEditingName = false;
  unsubscribe$ = new Subject<void>();
  isCommentFieldVisible: boolean;
  comment: string = '';
  description: string = '';
  isProductImageLoaded = false;

  @Input()
  set productItem(item: ProductItem) {
    this._productItem = { ...item, comment: item?.comment || '' };
    this.comment = item?.comment?.trim();
    this.description = item?.description;
    this.isCommentFieldVisible = item?.comment?.trim().length > 0;

    if (item?.isCustom && !item?.description) {
      this.startEditName();
    }
  }

  get productItem(): ProductItem {
    return this._productItem;
  }

  get isNameInEditMode(): boolean {
    return (
      (this.productItem.isCustom && !this.productItem?.description?.length) ||
      (this.productItem.isCustom && this.isEditingName)
    );
  }

  constructor(
    private readonly quickListFacade: SxmobileQuickListFacade,
    private readonly customToastControlService: CustomToastControlService
  ) {}

  get isCommentVisible(): boolean {
    return this.isCommentFieldVisible;
  }

  // Focus textarea after view is updated
  ngAfterViewChecked() {
    if (this.isEditing) {
      setTimeout(() => {
        this.editIconEl?.nativeElement.focus();
      });
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  handleCounterChange(quantity: number) {
    if (quantity < 1) {
      this.customToastControlService.showToast({
        message: "Quantity can't be equal to zero",
        duration: 7000,
        width: 261,
        height: 42,
        customType: CustomToastTypesEnum.CustomError,
        showCloseButton: true,
      });
    }

    this.quickListFacade.changeProductQuantity(this.selectedProject?.id, this.productItem.id, quantity);
  }

  removeItemComment() {
    if (this.comment?.length || this.productItem?.comment?.length) {
      this.quickListFacade.removeQuickListItemComment(this.selectedProject?.id, this.productItem);
    }
  }

  removeFromQuickList() {
    this.quickListFacade.removeFromQuickList(this.selectedProject?.id, this.productItem.id);

    this.customToastControlService.showToast({
      message: 'Item was removed from Quick List.',
      duration: 7000,
      width: 261,
      height: 42,
      customType: CustomToastTypesEnum.CustomSuccess,
      showCloseButton: true,
    });
  }

  handleAddComment(): void {
    if (this.productItem?.comment?.trim().length <= 0) {
      this.isCommentFieldVisible = !this.isCommentFieldVisible;
    }

    this.isEditing = !this.isEditing;
  }

  onFocusOut(): void {
    if (!this.comment?.length && this.productItem?.comment?.length) {
      this.quickListFacade.addQuickListItemComment(this.selectedProject?.id, this.productItem, '');
      this.isEditing = !this.isEditing;

      return;
    }

    this.quickListFacade.addQuickListItemComment(this.selectedProject?.id, this.productItem, this.comment);
    this.isEditing = !this.isEditing;
  }

  startEdit() {
    this.isEditing = true;

    // Wait for the next change detection cycle to set focus
    setTimeout(() => {
      this.editIconEl?.nativeElement.focus();
    }, 100);
  }

  getCounterConfig() {
    if (!this.productItem) {
      return {
        counter: this.productItem?.quantity || 1,
        uom: this.productItem?.quantityUom || QuantityUom.EA,
        step: 1,
      };
    }
    const { quantity, quantityUom } = this.productItem;
    return { counter: quantity, uom: quantityUom, step: 1 };
  }

  onCustomNameFocusOut(): void {
    if (!this.description?.trim().length && this.isNameInEditMode && this.productItem.description.trim()?.length) {
      this.description = this.productItem?.description;
      this.isEditingName = false;

      return;
    }

    if (!this.description?.trim().length) {
      this.quickListFacade.removeFromQuickList(this.selectedProject?.id, this.productItem.id);
    } else {
      this.quickListFacade.updateCustomQuickListItemDescription(
        this.selectedProject?.id,
        this.productItem,
        this.description
      );
      this.isEditingName = false; // Ensure input loses focus after entering a description
    }
  }

  onCustomNameChange(name: string): void {
    this.description = this.description.trim();
  }

  startEditName(): void {
    this.isEditingName = true;

    // Wait for the next change detection cycle to set focus
    setTimeout(() => {
      this.editNameInput?.nativeElement.focus();
    }, 100);
  }
}
