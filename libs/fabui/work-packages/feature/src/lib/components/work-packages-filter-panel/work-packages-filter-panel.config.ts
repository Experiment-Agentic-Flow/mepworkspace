export const WORK_PACKAGE_SECTION_IDS = {
  status: 'status',
  workshop: 'workshopId',
  dueDate: 'dueDate',
  vdcDueDate: 'vdcDueDate',
  fabricationStartDate: 'fabricationStartDate',
  tags: 'tags',
  project: 'projectId',
} as const;

export type WorkPackageSectionId = (typeof WORK_PACKAGE_SECTION_IDS)[keyof typeof WORK_PACKAGE_SECTION_IDS];

export const WORK_PACKAGE_CHECKBOX_SECTION_CONFIG = [
  {
    id: WORK_PACKAGE_SECTION_IDS.status,
    field: 'status',
  },
  {
    id: WORK_PACKAGE_SECTION_IDS.workshop,
    field: 'workshop.id',
  },
  {
    id: WORK_PACKAGE_SECTION_IDS.tags,
    field: 'tags',
  },
  {
    id: WORK_PACKAGE_SECTION_IDS.project,
    field: 'project.id',
  },
] as const;

export const WORK_PACKAGE_DATE_SECTION_CONFIG = [
  {
    id: WORK_PACKAGE_SECTION_IDS.dueDate,
    title: 'Due Date',
    apiField: 'dueDate',
  },
  {
    id: WORK_PACKAGE_SECTION_IDS.vdcDueDate,
    title: 'VDC Due Date',
    apiField: 'vdcDueDate',
  },
  {
    id: WORK_PACKAGE_SECTION_IDS.fabricationStartDate,
    title: 'Fabrication Start',
    apiField: 'fabricationStartDate',
  },
] as const;
