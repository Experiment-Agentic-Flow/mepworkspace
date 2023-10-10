The Factory Method Pattern is a creational design pattern that provides an interface for creating objects in a superclass, but allows subclasses to alter the type of objects that will be created. This pattern is useful when you have a class that cannot anticipate the type of objects it needs to create, or when you want to delegate the responsibility of object creation to its subclasses.

The Factory Method Pattern defines an abstract Creator class that declares a factory method for creating objects. The Creator class may also provide a default implementation of the factory method that creates a default ConcreteProduct object. The ConcreteCreator subclasses implement the factory method to create specific ConcreteProduct objects.

This pattern allows for loose coupling between the Creator and ConcreteProduct classes, as the Creator only depends on the abstract Product interface, and the ConcreteProduct classes only depend on the Creator interface. This makes it easy to add new ConcreteProduct classes without modifying the Creator class.

Overall, the Factory Method Pattern is a useful tool for creating flexible and extensible code that can adapt to changing requirements.

Simple exemple for this pattern: https://medium.com/cp-massive-programming/how-to-refactor-a-switch-statement-with-object-composition-in-angular-ba2bc308b7d2

Steps for adding new popup dialogs with this pattern:

1. Add a new class for your popup in this folder: mepworkspace\libs\sysque\toolbelt\feature\src\lib\popup-dialog-factory\dialogs
2. Add a new creator for your popup in this file: mepworkspace\libs\sysque\toolbelt\feature\src\lib\popup-dialog-factory\popup-dialog.creator.ts
3. Complete 'createDialog' function with your popup case from this facade file: mepworkspace\libs\sysque\toolbelt\feature\src\lib\popup-dialog-factory\popup-dialog.facade.ts
4. Global constants can be added in this folder: mepworkspace\libs\sysque\toolbelt\feature\src\lib\constants
