const pool = require('./db')

pool.query('SELECT NOW()')
  .then(result => {
    console.log('Database connected!')
    console.log(result.rows[0])
  })
  .catch(error => {
    console.error('Database connection failed:', error)
  })
  .finally(() => pool.end())