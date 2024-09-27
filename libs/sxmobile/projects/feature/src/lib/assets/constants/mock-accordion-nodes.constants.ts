import { AccordionNode } from "@hcworkspace/sxmobile/projects/model";

  export const MOCK_ACCORDION_NODES: AccordionNode[] = [
    {
      title: 'Projects',
      route: 'projects',
      borderBottom: true,
      topLevel: true,
      img: './assets/icons/folder-outline-black.svg',
      children: [
        {
          title: 'Westminster Building',
          route: 'projects/8d66c3e9-1643-456e-ae80-55ed141211ab',
          children: [
            {
              title: 'Quick List',
              route: 'projects/8d66c3e9-1643-456e-ae80-55ed141211ab/quick-list',
              img: './assets/images/quick-list-black.svg',
            },
            {
              title: 'Quick List - 1',
              route: 'projects/8d66c3e9-1643-456e-ae80-55ed141211ab/quick-list',
              img: './assets/images/quick-list-black.svg',
            },
          ],
        },
        { title: 'Children’s Hospital #223' },
      ],
    },
    {
      title: 'Requisitions',
      route: 'requisitions',
      borderBottom: true,
      topLevel: true,
      img: './assets/icons/clipboard-black.svg',
    },
  ];
