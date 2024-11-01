import { HelpResource, HelpTextBlock } from '../models/help.model';

export const HELP_TEXT_BLOCKS: HelpTextBlock[] = [
  {
    title: 'How can I be sure of the quality of the content?',
    text:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ' +
      'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. ' +
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
  },
  {
    title: 'Which manufacturers are represented?',
    text:
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. ' +
      'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
  },
  {
    title: 'Which formats are available?',
    text:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ' +
      'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. ' +
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. ' +
      'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
  },
  {
    title: 'How can I stay informed of content updates?',
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  },
  {
    title: 'Is this site only for Stabicad engineers?',
    text: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. ',
  },
];

export const HELP_RESOURCES: HelpResource[] = [
  {
    type: 'video',
    title: 'Learn about Our New Apps',
    linkIcon: '/assets/images/icons/icon-left-top.svg',
    linkLabel: 'Discover Video',
    badges: ['Buildable Content', 'ITM App', 'Revit App'],
    displayVector: false,
  },
  {
    type: 'pdf',
    title: 'Our Walk Through Guide',
    linkIcon: '/assets/images/icons/file-bottom.svg',
    linkLabel: 'Donwload PDF Guide',
    displayVector: true,
  },
];
