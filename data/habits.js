// Хранилище данных в памяти (без базы данных).
// Массив привычек - предметная область курсового проекта "Трекер привычек".

const habits = [
  {
    id: 1,
    title: 'Утренняя зарядка',
    description: 'Комплекс упражнений на 15 минут сразу после пробуждения.',
    category: 'Здоровье',
    frequency: 'daily',
    targetDays: 30,
    completedDays: 12,
    priority: 'high',
    createdAt: new Date('2026-08-01T07:00:00')
  },
  {
    id: 2,
    title: 'Чтение книг',
    description: 'Читать не менее 20 страниц художественной или технической литературы.',
    category: 'Развитие',
    frequency: 'daily',
    targetDays: 60,
    completedDays: 25,
    priority: 'medium',
    createdAt: new Date('2026-08-05T21:30:00')
  },
  {
    id: 3,
    title: 'Пить воду',
    description: 'Выпивать 2 литра воды в течение дня.',
    category: 'Здоровье',
    frequency: 'daily',
    targetDays: 21,
    completedDays: 18,
    priority: 'low',
    createdAt: new Date('2026-08-10T09:15:00')
  },
  {
    id: 4,
    title: 'Изучение английского',
    description: 'Проходить один урок на языковой платформе.',
    category: 'Развитие',
    frequency: 'weekly',
    targetDays: 90,
    completedDays: 40,
    priority: 'high',
    createdAt: new Date('2026-08-12T18:00:00')
  }
];

// Счётчик для генерации следующего идентификатора.
let nextId = 5;

function getNextId() {
  return nextId++;
}

module.exports = { habits, getNextId };
