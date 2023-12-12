import {cloneDeep} from 'lodash/cloneDeep';

export interface dxGroupPanelOptions {
  allowColumnDragging?: boolean;
  emptyPanelText?: string;
  visible?: boolean;
}

export const defaultGroupPanelOptions: dxGroupPanelOptions = {
  allowColumnDragging: true,
  emptyPanelText: undefined,
  visible: false,
};

/**
 * Create default group panel options for the MEP Grid.
 * @param options: Grid group panel Options. Overlapping options will override their defaults.
 **/
export const createGroupPanelOptions = (options?: Partial<dxGroupPanelOptions>): dxGroupPanelOptions => {
  const newDefaultGroupPanelOptions = cloneDeep(defaultGroupPanelOptions);
  return { ...newDefaultGroupPanelOptions, ...options };
};
