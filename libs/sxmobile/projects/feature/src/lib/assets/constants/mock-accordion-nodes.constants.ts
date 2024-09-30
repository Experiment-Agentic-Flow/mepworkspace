import { AccordionNode } from "@hcworkspace/sxmobile/projects/model";

  export const MOCK_ACCORDION_NODES: AccordionNode[] = [
    {
      id: 'projects',
      title: 'Projects',
      borderBottom: true,
      topLevel: true,
      img: './assets/icons/folder-outline-black.svg',
      children: [
        // {
        //   title: 'Westminster Building',
        //   borderLeftApplicable: true,
        //   route: 'projects/8d66c3e9-1643-456e-ae80-55ed141211ab',
        //   children: [
        //     {
        //       title: 'Quick List',
        //       route: 'projects/8d66c3e9-1643-456e-ae80-55ed141211ab/quick-list',
        //       img: './assets/images/quick-list-black.svg',
        //     },
        //     {
        //       title: 'Quick List - 1',
        //       route: 'projects/b25e840e-be11-4e9c-9770-6c292b1d6e11/quick-list',
        //       img: './assets/images/quick-list-black.svg',
        //     },
        //   ],
        // },
        // {
        //   title: 'Children’s Hospital #223',
        //   borderLeftApplicable: true,
        //   route: 'projects/f826f8ed-e383-4bac-b192-177a0a000901',
        // },
      ],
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
