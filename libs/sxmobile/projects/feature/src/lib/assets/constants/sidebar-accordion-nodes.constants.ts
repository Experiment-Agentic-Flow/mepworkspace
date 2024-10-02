import { AccordionNode } from "@hcworkspace/sxmobile/projects/model";

  export const SIDEBAR_ACCORDION_NODES: AccordionNode[] = [
    {
      id: 'projects',
      title: 'Projects',
      borderBottom: true,
      topLevel: true,
      img: './assets/icons/folder-outline-black.svg',
    },
    {
      id: 'requisitions',
      title: 'Requisitions',
      route: '/projects/requisitions',
      borderBottom: true,
      topLevel: true,
      img: './assets/icons/clipboard-black.svg',
    },
  ];
