# FabUI Lessons

- Keep implementation scoped to `apps/fabui` and `libs/fabui` unless the user explicitly approves broader workspace changes.
- For wait-cursor UX on async operations that involve web components, prefer a loading overlay that captures pointer events; class-based cursor inheritance alone may not override shadow-DOM pointer styles.
- Project create and project edit are separate UI flows (`project-wizard` vs `project-editor`); loading/cursor UX fixes must be applied to the exact active flow the user reports.
