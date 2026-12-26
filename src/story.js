import { tr, lang, touch } from './ui.js'
import { cast } from './actors.js'
import { activePoints, ground, occupied, pads, stage, locks } from './world.js'

export const nameOf = (hero) => hero.name || cast[hero.id][lang]
export const namesOf = (s) => s.heroes.map(nameOf)
export const titleOf = (s) => namesOf(s).join(' & ')
export const decorNames = () => [
  [tr('Bed', 'Кровать'), tr('Sofa', 'Диван'), tr('Hammock', 'Гамак')],
  [tr('Piano', 'Пианино'), tr('Desk', 'Стол'), tr('Bookcase', 'Книжный шкаф')],
  [tr('Vines', 'Зелень'), tr('Lights', 'Гирлянда'), tr('Paper stars', 'Бумажные звёзды')]
]
export function objectives(s) {
  if (s.inside)
    return [
      tr('Make yourselves at home', 'Обживайтесь'),
      tr(
        'Tap the picture to make a mosaic. Tap the piano to play your tune. Use the plus signs to change the furniture.',
        'Нажмите на картину, чтобы собрать мозаику. На пианино можно сыграть вашу мелодию. Плюсами меняйте обстановку.'
      )
    ]
  const placed = [null, pads, null, stage, null, locks][s.step]
  const count = placed ? occupied(placed, s.heroes).filter(Boolean).length + ' / 2' : ''
  switch (s.step) {
    case 0:
      return [
        tr('Open the parcel', 'Откройте посылку'),
        touch.matches
          ? tr(
              'Tap the parcel on the shore. Look for the red bow.',
              'Нажмите на посылку с красным бантом на берегу.'
            )
          : tr(
              'Tap the red bow on the shore. Or walk up with WASD and press E.',
              'Нажмите на красный бант на берегу. Или подойдите к посылке на WASD и нажмите E.'
            )
      ]
    case 1:
      return [
        tr('Stand on both pads', 'Встаньте на кнопки'),
        tr(
          'Match the numbers on the path. Stay on your pad until both are pressed.',
          'Встаньте на свои номера на тропинке. Обе кнопки должны быть нажаты одновременно.'
        ),
        count
      ]
    case 2: {
      const together = s.heroes.every((p) => ground(p.x, p.y) === 2)
      if (!together)
        return [
          tr('Meet in the orchard', 'Встретьтесь в саду'),
          tr(
            'Lead both heroes across the bridge to the left. The numbered mats show where to meet.',
            'Перейдите по левому мосту в сад. Встретьтесь на полянке между деревьями.'
          ),
          2 - activePoints(s).length + ' / 2'
        ]
      return [
        tr('Catch the fireflies', 'Поймайте светлячков'),
        tr(
          'Stretch the golden thread between you. Walk it across all three fireflies. Try moving just one hero at a time.',
          'Растяните золотую нить между героями и проведите ей по трём светлячкам. Можно двигать по одному герою.'
        ),
        s.flies.length + ' / 3'
      ]
    }
    case 3:
      return [
        tr('Play a lighthouse duet', 'Сыграйте у маяка'),
        tr(
          'Cross to the island on the right. Stand on both music switches. One of you will play four notes, the other will echo them.',
          'Перейдите на правый остров. Встаньте на обе кнопки с нотами. Один из вас сыграет мелодию, второй её повторит.'
        ),
        count
      ]
    case 4:
      return [
        tr('Build the roof', 'Соберите крышу'),
        tr(
          'Go back to the middle island. Tap the house to choose a roof and snap the pieces together.',
          'Вернитесь на средний остров. Нажмите на домик, выберите цвет крыши и соедините детали.'
        )
      ]
    case 5:
      return [
        tr('Turn both keys', 'Поверните оба ключа'),
        tr(
          'Stand side by side on the two numbered tiles by your new front door.',
          'Встаньте рядом на две плитки у порога нового дома.'
        ),
        count
      ]
    default:
      return [
        tr('Your island', 'Ваш остров'),
        tr(
          'Furnish your home or find three pink shells for the chest by the lighthouse.',
          'Обставьте дом или найдите три розовые ракушки для сундука у маяка.'
        )
      ]
  }
}
export function letters(s) {
  return [
    [
      tr('Special delivery', 'Вам посылка'),
      tr(
        'Two little keys fall out. Two people took turns writing the note inside.',
        'Из коробки выпали два маленьких ключа и записка. В ней строчка за строчкой чередуются два почерка.'
      ),
      tr(
        '“The storm took our house apart. If you find these keys, start with the bridge. One pad each. And please feed the postman.”',
        '«Шторм разобрал наш дом по кирпичику. Если найдёте ключи, начните с моста. Каждому по кнопке. И покормите почтальона».'
      )
    ],
    [
      tr('The first crossing', 'Первый мост'),
      tr(
        'The cat swallows a biscuit, then trots across the bridge. A golden thread unspools from his mailbag.',
        'Кот проглотил печенье и потрусил через мост. Из его почтовой сумки потянулась золотая нить.'
      ),
      tr(
        '“Walls go up in a flash if you can borrow a little light.”',
        '«Стены вырастут вмиг, если вы одолжите у светлячков немного света».'
      )
    ],
    [
      tr('Light in the windows', 'Свет в окнах'),
      tr(
        'Three sparks dart through the window frames. The walls click into place. A tiny piano key drops out of the envelope.',
        'Три искорки проскочили сквозь оконные рамы. Стены встали на место. Из конверта выпала крошечная клавиша.'
      ),
      tr(
        '“The lighthouse used to play our song whenever we sailed home. Can you wake it up?”',
        '«Каждый раз, когда мы возвращались домой, маяк играл нашу песню. Сможете его разбудить?»'
      )
    ],
    [
      tr('A song for the way home', 'Песня для дороги домой'),
      tr(
        'The lighthouse winks back. Its beam points to a box of roof tiles and a scribble on the lid.',
        'Маяк подмигнул и осветил коробку с черепицей. На крышке чья-то приписка.'
      ),
      tr(
        '“We never could agree on the colour. You pick.”',
        '«С цветом мы так и не договорились. Выбирайте сами».'
      )
    ],
    [
      tr('Almost home', 'Почти дома'),
      tr(
        'The last tile clicks. The cat sits down on the step and gives each of you a very pointed look.',
        'Последняя деталь щёлкнула. Кот сел на ступеньку. Посмотрел на дверь. Потом на вас. Снова на дверь.'
      ),
      tr('The two little keys fit the front door.', 'Оба ключа подходят к входной двери.')
    ],
    [
      tr('A letter from us', 'Письмо от нас'),
      tr(
        'Behind the door, on the back of a photo of you two, you recognise your own handwriting.',
        'За дверью висит ваша фотография. На обороте вы узнаёте собственные почерки.'
      ),
      tr(
        '“We’ve lived here for years. Today we found our first two keys in a drawer. We’re sending them back to the day we arrived, just in case you need a hand. P.S. He still asks for two breakfasts.”',
        '«Мы живём здесь уже много лет. Сегодня в ящике нашлись наши первые ключи. Отправляем их в тот день, когда мы сюда приплыли. Вдруг пригодятся. P. S. Кот до сих пор требует два завтрака».'
      )
    ]
  ]
}
export function questions() {
  return [
    tr(
      'What’s one little thing I do that makes a place feel like home?',
      'Какая моя мелкая привычка даёт тебе ощущение дома?'
    ),
    tr(
      'We have a free evening and a boat. Where shall we go?',
      'У нас свободный вечер и лодка. Куда поплывём?'
    ),
    tr(
      'Which ordinary day together would you play all over again?',
      'Какой наш обычный день хочется прожить ещё раз?'
    ),
    tr('What should we name this island?', 'Как назовём наш остров?'),
    tr('What would you like us to learn together?', 'Чему нам стоит научиться вместе?'),
    tr(
      'If we could keep one sound from today, what would you choose?',
      'Какой звук из сегодняшнего дня нам стоит сохранить на память?'
    ),
    tr(
      'What would you write on a postcard to us ten years from now?',
      'Что напишем на открытке нам через десять лет?'
    ),
    tr('What should we make for our first breakfast here?', 'Что приготовим на наш первый завтрак здесь?'),
    tr('What’s something I do that still makes you laugh?', 'Что я делаю такого, что до сих пор тебя смешит?'),
    tr(
      'Which of our little traditions would you bring to this island?',
      'Какую нашу маленькую традицию перенесём на остров?'
    )
  ]
}
