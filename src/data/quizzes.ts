import type { QuizPack } from '../types'

export const QUIZ_PACKS: QuizPack[] = [
  {
    id: 'harbor-trivia',
    title: 'Harbor Trivia',
    blurb: 'Quick facts about oceans, docks, and curious creatures.',
    price: 0,
    questions: [
      {
        id: 'h1',
        prompt: 'What do you call a baby kangaroo?',
        choices: ['Joey', 'Cub', 'Pup', 'Kit'],
        correctIndexes: [0],
      },
      {
        id: 'h2',
        prompt: 'How many continents are on Earth?',
        choices: ['5', '6', '7', '8'],
        correctIndexes: [2],
      },
      {
        id: 'h3',
        prompt: 'Which planet is known as the Red Planet?',
        choices: ['Venus', 'Mars', 'Jupiter', 'Mercury'],
        correctIndexes: [1],
      },
      {
        id: 'h4',
        prompt: 'What is H2O better known as?',
        choices: ['Salt', 'Water', 'Air', 'Ice cream'],
        correctIndexes: [1],
      },
      {
        id: 'h5',
        prompt: 'Which animal is famous for black-and-white stripes?',
        choices: ['Tiger', 'Zebra', 'Panda', 'Skunk'],
        correctIndexes: [1],
      },
      {
        id: 'h6',
        prompt: 'What do bees collect to make honey?',
        choices: ['Pollen', 'Nectar', 'Sap', 'Dew'],
        correctIndexes: [1],
      },
      {
        id: 'h7',
        prompt: 'Which shape has three sides?',
        choices: ['Square', 'Circle', 'Triangle', 'Pentagon'],
        correctIndexes: [2],
      },
      {
        id: 'h8',
        prompt: 'What is the largest ocean on Earth?',
        choices: ['Atlantic', 'Indian', 'Arctic', 'Pacific'],
        correctIndexes: [3],
      },
    ],
  },
  {
    id: 'pixel-math',
    title: 'Math Dash',
    blurb: 'Speedy number puzzles for racing across the pier.',
    price: 200,
    questions: [
      {
        id: 'm1',
        prompt: 'What is 7 + 5?',
        choices: ['10', '11', '12', '13'],
        correctIndexes: [2],
      },
      {
        id: 'm2',
        prompt: 'What is 9 × 3?',
        choices: ['18', '24', '27', '30'],
        correctIndexes: [2],
      },
      {
        id: 'm3',
        prompt: 'What is 20 − 8?',
        choices: ['10', '12', '14', '16'],
        correctIndexes: [1],
      },
      {
        id: 'm4',
        prompt: 'Half of 48 is…',
        choices: ['18', '22', '24', '26'],
        correctIndexes: [2],
      },
      {
        id: 'm5',
        prompt: 'What is 100 ÷ 4?',
        choices: ['20', '25', '30', '40'],
        correctIndexes: [1],
      },
      {
        id: 'm6',
        prompt: 'Which number is even?',
        choices: ['17', '21', '26', '33'],
        correctIndexes: [2],
      },
      {
        id: 'm7',
        prompt: 'What is 6²?',
        choices: ['12', '30', '36', '42'],
        correctIndexes: [2],
      },
      {
        id: 'm8',
        prompt: '3 + 3 × 3 equals…',
        choices: ['12', '18', '9', '15'],
        correctIndexes: [0],
      },
    ],
  },
  {
    id: 'world-bits',
    title: 'World Bits',
    blurb: 'Geography and culture nuggets in bite-sized form.',
    price: 250,
    questions: [
      {
        id: 'w1',
        prompt: 'Which country is shaped a bit like a boot?',
        choices: ['Spain', 'Italy', 'Greece', 'Portugal'],
        correctIndexes: [1],
      },
      {
        id: 'w2',
        prompt: 'What is the capital of Japan?',
        choices: ['Osaka', 'Kyoto', 'Tokyo', 'Nagoya'],
        correctIndexes: [2],
      },
      {
        id: 'w3',
        prompt: 'The Nile River is mostly associated with…',
        choices: ['Brazil', 'Egypt', 'Canada', 'India'],
        correctIndexes: [1],
      },
      {
        id: 'w4',
        prompt: 'Which is the smallest planet in our solar system?',
        choices: ['Mars', 'Mercury', 'Venus', 'Pluto'],
        correctIndexes: [1],
      },
      {
        id: 'w5',
        prompt: 'What language is primarily spoken in Brazil?',
        choices: ['Spanish', 'Portuguese', 'French', 'Italian'],
        correctIndexes: [1],
      },
      {
        id: 'w6',
        prompt: 'Mount Everest sits in which mountain range?',
        choices: ['Andes', 'Alps', 'Rockies', 'Himalayas'],
        correctIndexes: [3],
      },
      {
        id: 'w7',
        prompt: 'Which continent is also a country?',
        choices: ['Asia', 'Australia', 'Africa', 'Europe'],
        correctIndexes: [1],
      },
      {
        id: 'w8',
        prompt: 'What is the freezing point of water in Celsius?',
        choices: ['0°', '32°', '10°', '100°'],
        correctIndexes: [0],
      },
    ],
  },
  {
    id: 'critter-facts',
    title: 'Critter Facts',
    blurb: 'Animal questions for curious racers.',
    price: 180,
    questions: [
      {
        id: 'c1',
        prompt: 'Which animal is known for laughing sounds?',
        choices: ['Owl', 'Hyena', 'Frog', 'Deer'],
        correctIndexes: [1],
      },
      {
        id: 'c2',
        prompt: 'What do pandas mostly eat?',
        choices: ['Fish', 'Bamboo', 'Berries', 'Leaves'],
        correctIndexes: [1],
      },
      {
        id: 'c3',
        prompt: 'How many legs does a spider usually have?',
        choices: ['6', '8', '10', '12'],
        correctIndexes: [1],
      },
      {
        id: 'c4',
        prompt: 'Which bird cannot fly?',
        choices: ['Eagle', 'Penguin', 'Sparrow', 'Hawk'],
        correctIndexes: [1],
      },
      {
        id: 'c5',
        prompt: 'A group of lions is called a…',
        choices: ['Pack', 'Herd', 'Pride', 'Flock'],
        correctIndexes: [2],
      },
      {
        id: 'c6',
        prompt: 'Which animal has a long sticky tongue for ants?',
        choices: ['Tiger', 'Anteater', 'Goat', 'Seal'],
        correctIndexes: [1],
      },
      {
        id: 'c7',
        prompt: 'What is a baby cat called?',
        choices: ['Pup', 'Calf', 'Kitten', 'Foal'],
        correctIndexes: [2],
      },
      {
        id: 'c8',
        prompt: 'Which sea animal has eight arms?',
        choices: ['Shark', 'Octopus', 'Crab', 'Whale'],
        correctIndexes: [1],
      },
    ],
  },
  {
    id: 'space-bits',
    title: 'Space Bits',
    blurb: 'Stars, planets, and sky puzzles.',
    price: 300,
    questions: [
      {
        id: 's1',
        prompt: 'What is the closest star to Earth?',
        choices: ['Polaris', 'The Sun', 'Sirius', 'Mars'],
        correctIndexes: [1],
      },
      {
        id: 's2',
        prompt: 'How many planets are in our solar system?',
        choices: ['7', '8', '9', '10'],
        correctIndexes: [1],
      },
      {
        id: 's3',
        prompt: 'Which planet has famous rings?',
        choices: ['Mars', 'Venus', 'Saturn', 'Mercury'],
        correctIndexes: [2],
      },
      {
        id: 's4',
        prompt: 'What do we call a flying rock that burns in the sky?',
        choices: ['Comet', 'Meteor', 'Moon', 'Asteroid belt'],
        correctIndexes: [1],
      },
      {
        id: 's5',
        prompt: 'The Moon orbits around…',
        choices: ['The Sun', 'Mars', 'Earth', 'Jupiter'],
        correctIndexes: [2],
      },
      {
        id: 's6',
        prompt: 'Which planet is farthest from the Sun?',
        choices: ['Uranus', 'Neptune', 'Saturn', 'Jupiter'],
        correctIndexes: [1],
      },
      {
        id: 's7',
        prompt: 'Astronauts wear suits mainly to…',
        choices: ['Look cool', 'Stay safe in space', 'Run faster', 'Float for fun'],
        correctIndexes: [1],
      },
      {
        id: 's8',
        prompt: 'A light-year measures…',
        choices: ['Time', 'Distance', 'Weight', 'Temperature'],
        correctIndexes: [1],
      },
    ],
  },
  {
    id: 'food-fest',
    title: 'Food Fest',
    blurb: 'Tasty trivia about snacks and meals.',
    price: 160,
    questions: [
      {
        id: 'f1',
        prompt: 'Which fruit is yellow and grows in bunches?',
        choices: ['Apple', 'Banana', 'Grape', 'Pear'],
        correctIndexes: [1],
      },
      {
        id: 'f2',
        prompt: 'Pizza is often topped with melted…',
        choices: ['Cheese', 'Soap', 'Sand', 'Glue'],
        correctIndexes: [0],
      },
      {
        id: 'f3',
        prompt: 'Which drink is made from beans?',
        choices: ['Milk', 'Coffee', 'Lemonade', 'Juice'],
        correctIndexes: [1],
      },
      {
        id: 'f4',
        prompt: 'Carrots are usually what color?',
        choices: ['Blue', 'Orange', 'Purple', 'Black'],
        correctIndexes: [1],
      },
      {
        id: 'f5',
        prompt: 'Which food is made from potatoes?',
        choices: ['French fries', 'Rice', 'Pasta', 'Bread only'],
        correctIndexes: [0],
      },
      {
        id: 'f6',
        prompt: 'Honey is made by…',
        choices: ['Bees', 'Cows', 'Cats', 'Fish'],
        correctIndexes: [0],
      },
      {
        id: 'f7',
        prompt: 'Which one is a dairy food?',
        choices: ['Cheese', 'Apple', 'Rice', 'Carrot'],
        correctIndexes: [0],
      },
      {
        id: 'f8',
        prompt: 'Ice cream is usually kept…',
        choices: ['Hot', 'Frozen', 'Underwater', 'In sand'],
        correctIndexes: [1],
      },
    ],
  },
  {
    id: 'sports-sprint',
    title: 'Sports Sprint',
    blurb: 'Quick sports questions for fast racers.',
    price: 170,
    questions: [
      {
        id: 'sp1',
        prompt: 'How many players are on a soccer team on the field?',
        choices: ['9', '10', '11', '12'],
        correctIndexes: [2],
      },
      {
        id: 'sp2',
        prompt: 'A basketball hoop is shaped like a…',
        choices: ['Square', 'Triangle', 'Circle', 'Star'],
        correctIndexes: [2],
      },
      {
        id: 'sp3',
        prompt: 'In baseball, you hit the ball with a…',
        choices: ['Bat', 'Racket', 'Stick only', 'Glove'],
        correctIndexes: [0],
      },
      {
        id: 'sp4',
        prompt: 'The Olympics happen every how many years?',
        choices: ['2', '3', '4', '5'],
        correctIndexes: [2],
      },
      {
        id: 'sp5',
        prompt: 'Swimming races happen in a…',
        choices: ['Pool', 'Kitchen', 'Closet', 'Tree'],
        correctIndexes: [0],
      },
      {
        id: 'sp6',
        prompt: 'A touchdown is scored in…',
        choices: ['Golf', 'Football', 'Chess', 'Bowling'],
        correctIndexes: [1],
      },
      {
        id: 'sp7',
        prompt: 'Tennis is played with a ball and a…',
        choices: ['Racket', 'Bat', 'Net only', 'Helmet'],
        correctIndexes: [0],
      },
      {
        id: 'sp8',
        prompt: 'A marathon is a long…',
        choices: ['Race', 'Nap', 'Song', 'Sandwich'],
        correctIndexes: [0],
      },
    ],
  },
  {
    id: 'dino-dig',
    title: 'Dino Dig',
    blurb: 'Dinosaurs, fossils, and prehistoric fun.',
    price: 190,
    questions: [
      {
        id: 'd1',
        prompt: 'Which dinosaur name means “tyrant lizard king”?',
        choices: ['Triceratops', 'T-Rex', 'Stegosaurus', 'Velociraptor'],
        correctIndexes: [1],
      },
      {
        id: 'd2',
        prompt: 'Fossils are mostly found in…',
        choices: ['Clouds', 'Rock', 'Soup', 'Glass'],
        correctIndexes: [1],
      },
      {
        id: 'd3',
        prompt: 'Triceratops is known for having…',
        choices: ['Three horns', 'Wings', 'No legs', 'Feathers only'],
        correctIndexes: [0],
      },
      {
        id: 'd4',
        prompt: 'Dinosaurs lived in a time called the…',
        choices: ['Mesozoic', 'Tomorrow', 'Future', 'Weekend'],
        correctIndexes: [0],
      },
      {
        id: 'd5',
        prompt: 'A paleontologist studies…',
        choices: ['Fossils', 'Clouds', 'Cars', 'Music only'],
        correctIndexes: [0],
      },
      {
        id: 'd6',
        prompt: 'Stegosaurus is famous for plates on its…',
        choices: ['Back', 'Nose', 'Toes', 'Ears'],
        correctIndexes: [0],
      },
      {
        id: 'd7',
        prompt: 'Most dinosaurs hatched from…',
        choices: ['Eggs', 'Bubbles', 'Cans', 'Boxes'],
        correctIndexes: [0],
      },
      {
        id: 'd8',
        prompt: 'Which is NOT a dinosaur?',
        choices: ['T-Rex', 'Shark', 'Triceratops', 'Brachiosaurus'],
        correctIndexes: [1],
      },
    ],
  },
]

export const FREE_PACK_IDS = QUIZ_PACKS.filter((p) => p.price === 0).map((p) => p.id)

export function getPack(id: string): QuizPack {
  const pack = QUIZ_PACKS.find((p) => p.id === id)
  if (!pack) throw new Error(`Unknown pack: ${id}`)
  return pack
}

