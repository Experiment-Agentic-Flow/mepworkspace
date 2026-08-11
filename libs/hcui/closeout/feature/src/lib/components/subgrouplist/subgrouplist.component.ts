import { cloneDeep } from 'lodash';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Component, OnInit, Input, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { diff } from 'deep-object-diff';
import { takeWhile } from 'rxjs/operators';
import {
  ContractPayloadModel,
  NewSubContractorGroupModel,
  SubContractorGroup,
} from '@hcworkspace/hcui/closeout/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { aptrinsicEvents } from '../../aptrinsic/aptrinsic-events';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-subgrouplist',
  templateUrl: './subgrouplist.component.html',
  styleUrls: ['./subgrouplist.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SubgrouplistComponent implements OnInit {
  @Input() currencySymbol$: Observable<string>;
  currentlyEditingSubContractorGroup: SubContractorGroup;
  originalSubContractorGroupName: string;
  subContractorGroupsModels: SubContractorGroup[] = [];
  subContractorGroupDataSource: DataSource;
  contractPayloadModel: ContractPayloadModel;
  subGroupState: SubContractorGroup[];
  key: string;
  value: number;
  index: number;
  isV2Estimate: boolean;
  estimateId: string;
  alive = true;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private aptrinsic: AptrinsicService,
    private estimatesApi: EstimatesApi
  ) {}

  ngOnInit(): void {
    this.estimatesApi.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate.id;
      if (selectedEstimate?.version === 2) {
        this.isV2Estimate = true;
      } else {
        this.isV2Estimate = false;
      }
    });
  }

  @Input()
  set subContractorGroups(subContractorGroups: SubContractorGroup[]) {
    this.subGroupState = cloneDeep(subContractorGroups);

    if (!this.isSubContractorGroupEditValid()) this.cancelEdit(this.currentlyEditingSubContractorGroup);

    this.subContractorGroupsModels = subContractorGroups
      ? subContractorGroups.map((subContractorGroup) => {
          return this.currentlyEditingSubContractorGroup &&
            subContractorGroup.id === this.currentlyEditingSubContractorGroup.id
            ? this.currentlyEditingSubContractorGroup
            : new NewSubContractorGroupModel(subContractorGroup);
        })
      : [];

    this.subContractorGroupDataSource = new DataSource({
      store: new ArrayStore({
        data: this.subContractorGroupsModels,
      }),
    });
  }

  isEditing(subContractorGroup: SubContractorGroup) {
    if (!this.currentlyEditingSubContractorGroup) {
      return false;
    }

    return subContractorGroup.id === this.currentlyEditingSubContractorGroup.id;
  }

  beginEdit(subContractorGroup: SubContractorGroup) {
    this.currentlyEditingSubContractorGroup = subContractorGroup;
    this.originalSubContractorGroupName = subContractorGroup.name;
  }

  footerDataChange(data: SubContractorGroup) {
    this.aptrinsicHandleDataChange(data);

    this.isV2Estimate
      ? this.closeoutFacade.updateSubUsingLineItemData(data, this.estimateId)
      : this.closeoutFacade.updateSub(data);
  }

  acceptEdit(subContractorGroup: SubContractorGroup) {
    if (!this.currentlyEditingSubContractorGroup) {
      return;
    }
    this.currentlyEditingSubContractorGroup = null;

    this.isV2Estimate
      ? this.closeoutFacade.updateSubUsingLineItemData(subContractorGroup, this.estimateId)
      : this.closeoutFacade.updateSub(subContractorGroup);
  }

  deleteSubGroup(e, index, item: SubContractorGroup) {
    item.deleted = true;
    this.isV2Estimate
      ? this.closeoutFacade.updateSubUsingLineItemData(item, this.estimateId)
      : this.closeoutFacade.updateSub(item);
  }

  cancelEdit(subContractorGroup: SubContractorGroup) {
    if (!this.currentlyEditingSubContractorGroup) {
      return;
    }

    this.currentlyEditingSubContractorGroup = null;
    subContractorGroup.name = this.originalSubContractorGroupName;
  }

  @HostListener('document:keyup', ['$event.key'])
  handleKeyup(key: string) {
    switch (key) {
      case 'Enter':
        if (!this.isSubContractorGroupEditValid()) {
          return;
        }
        this.acceptEdit(this.currentlyEditingSubContractorGroup);
        break;

      case 'Escape':
        this.cancelEdit(this.currentlyEditingSubContractorGroup);
        break;
    }
    return true;
  }

  @HostListener('document:mouseup', ["$event.target.attributes.getNamedItem('data-save')"])
  handleMouseup(save: Attr) {
    if (!this.isSubContractorGroupEditValid()) {
      this.cancelEdit(this.currentlyEditingSubContractorGroup);
    } else if (!save || save.value !== 'false') {
      this.acceptEdit(this.currentlyEditingSubContractorGroup);
    }
    return true;
  }

  private isSubContractorGroupEditValid() {
    return this.currentlyEditingSubContractorGroup && this.currentlyEditingSubContractorGroup.name.trim() !== '';
  }

  //  ** begin aptrinsic
  iterate(obj) {
    if (obj) {
      Object.keys(obj).forEach((key) => {
        const parse = Number(key);

        if (!isNaN(parse)) {
          this.index = parse;
        }
        if (typeof obj[key] === 'object') {
          this.iterate(obj[key]);
        } else {
          this.key = key;
          this.value = obj[key];
        }
      });
    }
  }

  aptrinsicHandleDataChange(data: SubContractorGroup) {
    try {
      var ekp = diff(this.subGroupState, data);
      this.iterate(ekp);
      if (this.key !== 'deleted') {
        if (this.key === 'tax') {
          let changed = true;
          if (this.subGroupState[this.index].tax === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeTax, {
            [aptrinsicEvents.Activity]: 'Subcontractors',
            [aptrinsicEvents.Level]: 'Item',
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
          });
        }
        if (this.key === 'overhead') {
          let changed = true;
          if (this.subGroupState[this.index].overhead === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeOverhead, {
            [aptrinsicEvents.Activity]: 'Subcontractors',
            [aptrinsicEvents.Level]: 'Item',
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
          });
        }
        if (this.key === 'markup') {
          let changed = true;
          if (this.subGroupState[this.index].markup === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeMarkup, {
            [aptrinsicEvents.Activity]: 'Subcontractors',
            [aptrinsicEvents.Level]: 'Item',
            [aptrinsicEvents.IsChange]: changed,
            [aptrinsicEvents.Value]: this.value,
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
  }
  //  ** end aptrinsic

  ngOnDestroy() {
    this.alive = false;
  }
}
