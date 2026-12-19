module.exports = {
  categories: {
    fields: { name: { max: 40, required: true }, description: { max: 200, default: '' } },
    columns: 'id, name, description'
  },
  habits: {
    fields: {
      category_id: { integer: true, required: true },
      title: { max: 60, required: true },
      description: { max: 300, default: '' },
      target_days: { integer: true, required: true, upper: 9999 }
    },
    columns: 'id, category_id, title, description, target_days',
    filter: 'category_id'
  },
  completions: {
    fields: {
      habit_id: { integer: true, required: true },
      date: { date: true, required: true },
      note: { max: 200, default: '' }
    },
    columns: 'id, habit_id, to_char(date, \'YYYY-MM-DD\') AS date, note',
    filter: 'habit_id'
  }
};
