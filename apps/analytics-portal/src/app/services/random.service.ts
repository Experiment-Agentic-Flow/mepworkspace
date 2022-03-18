/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RandomService {

  constructor() { }

  public getRandomFirstName(): string {
    const items = ['Liam',
      'Noah',
      'Oliver',
      'William',
      'Elijah',
      'James',
      'Benjamin',
      'Lucas',
      'Mason',
      'Ethan',
      'Alexander',
      'Henry',
      'Jacob',
      'Michael',
      'Daniel',
      'Logan',
      'Jackson',
      'Sebastian',
      'Jack',
      'Aiden',
      'Owen',
      'Samuel',
      'Matthew',
      'Joseph',
      'Levi',
      'Mateo',
      'David',
      'John',
      'Wyatt',
      'Carter',
      'Julian',
      'Luke',
      'Grayson',
      'Isaac',
      'Jayden',
      'Theodore',
      'Gabriel',
      'Anthony',
      'Dylan',
      'Leo',
      'Lincoln',
      'Jaxon',
      'Asher',
      'Christopher',
      'Josiah',
      'Andrew',
      'Thomas',
      'Joshua',
      'Ezra',
      'Hudson',
      'Charles',
      'Caleb',
      'Isaiah',
      'Ryan',
      'Nathan',
      'Adrian',
      'Christian',
      'Maverick',
      'Colton',
      'Elias',
      'Aaron',
      'Eli',
      'Landon',
      'Jonathan',
      'Nolan',
      'Hunter',
      'Cameron',
      'Connor',
      'Santiago',
      'Jeremiah',
      'Ezekiel',
      'Angel',
      'Roman',
      'Easton',
      'Miles',
      'Robert',
      'Jameson',
      'Nicholas',
      'Greyson',
      'Cooper',
      'Ian',
      'Carson',
      'Axel',
      'Jaxson',
      'Dominic',
      'Leonardo',
      'Luca',
      'Austin',
      'Jordan',
      'Adam',
      'Xavier',
      'Jose',
      'Jace',
      'Everett',
      'Declan',
      'Evan',
      'Kayden',
      'Parker',
      'Wesley',
      'Kai'];

    const index = Math.floor(Math.random() * Math.floor(items.length));
    return items[index];
  }

  public getRandomLastName(): string {
    const items = ['Adams'
      , 'Allen'
      , 'Alvarez'
      , 'Anderson'
      , 'Arcia'
      , 'Avis'
      , 'Bailey'
      , 'Baker'
      , 'Bennett'
      , 'Brooks'
      , 'Campbell'
      , 'Carter'
      , 'Castillo'
      , 'Chavez'
      , 'Clark'
      , 'Collins'
      , 'Cook'
      , 'Cooper'
      , 'Cox'
      , 'Cruz'
      , 'Diaz'
      , 'Edwards'
      , 'Evans'
      , 'Flores'
      , 'Foster'
      , 'Gomez'
      , 'Gonzalez'
      , 'Gray'
      , 'Green'
      , 'Gutierrez'
      , 'Hall'
      , 'Harris'
      , 'Hernandez'
      , 'Hill'
      , 'Howard'
      , 'Hughes'
      , 'Iller'
      , 'Illiams'
      , 'Jackson'
      , 'James'
      , 'Jimenez'
      , 'Kelly'
      , 'Kim'
      , 'King'
      , 'Lee'
      , 'Lewis'
      , 'Long'
      , 'Lopez'
      , 'Martin'
      , 'Martinez'
      , 'Mendoza'
      , 'Mitchell'
      , 'Mith'
      , 'Moore'
      , 'Morales'
      , 'Morgan'
      , 'Morris'
      , 'Murphy'
      , 'Myers'
      , 'Nelson'
      , 'Nguyen'
      , 'Odriguez'
      , 'Ohnson'
      , 'Ones'
      , 'Ortiz'
      , 'Parker'
      , 'Patel'
      , 'Perez'
      , 'Peterson'
      , 'Phillips'
      , 'Price'
      , 'Ramirez'
      , 'Ramos'
      , 'Reed'
      , 'Reyes'
      , 'Richardson'
      , 'Rivera'
      , 'Roberts'
      , 'Robinson'
      , 'Rogers'
      , 'Ross'
      , 'Rown'
      , 'Ruiz'
      , 'Sanchez'
      , 'Sanders'
      , 'Scott'
      , 'Stewart'
      , 'Taylor'
      , 'Thomas'
      , 'Thompson'
      , 'Torres'
      , 'Turner'
      , 'Walker'
      , 'Ward'
      , 'Watson'
      , 'White'
      , 'Wilson'
      , 'Wood'
      , 'Wright'
      , 'Young'];

    const index = Math.floor(Math.random() * Math.floor(items.length));
    return items[index];
  }

  public getRandomFullName(): string {
    return `${this.getRandomFirstName()} ${this.getRandomLastName()}`;
  }

  public getRandomPhrase(): string {
    const items = ['On the other hand, we denounce with righteous indignation',
      'and dislike men who are so beguiled and demoralized',
      'by the charms of pleasure of the moment, so blinded by desire',
      'that they cannot foresee the pain and trouble that are bound to ensue',
      'and equal blame belongs to those who fail in their duty through',
      'weakness of will, which is the same as saying through shrinking from toil and pain',
      'These cases are perfectly simple and easy to distinguish',
      'In a free hour, when our power of choice is untrammelled',
      'when nothing prevents our being able to do what we like best',
      'every pleasure is to be welcomed and every pain avoided',
      'But in certain circumstances and owing to the claims of duty or the obligations of business',
      'it will frequently occur that pleasures have to be repudiated and annoyances accepted',
      'The wise man therefore always holds in these matters to this principle of selection',
      'he rejects pleasures to secure other greater pleasures',
      'or else he endures pains to avoid worse pains',
      'Contrary to popular belief, Lorem Ipsum is not simply random text',
      'It has roots in a piece of classical Latin literature from 45 BC',
      'making it over 2000 years old. Richard McClintock, a Latin professor at Hampden-Sydney College in Virginia',
      'looked up one of the more obscure Latin words, consectetur',
      'from a Lorem Ipsum passage, and going through the cites of the word in classical literature',
      'discovered the undoubtable source. Lorem Ipsum comes from sections 1.10.32 and 1.10.33',
      '"de Finibus Bonorum et Malorum" (The Extremes of Good and Evil) by Cicero, written in 45 BC',
      'This book is a treatise on the theory of ethics, very popular during the Renaissance',
      'The first line of Lorem Ipsum, "Lorem ipsum dolor sit amet..", comes from a line in section 1.10.32.'
    ];

    const index = Math.floor(Math.random() * Math.floor(items.length));
    return items[index];
  }
}
