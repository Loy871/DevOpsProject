
import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = '/api/tasks'

function App() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    async function fetchTasks() {
      try {
        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Failed to fetch tasks')
        }

        const data = await response.json()
        setTasks(data)
      } catch (error) {
        console.error(error)
        setError('De taken konden niet worden geladen. Controleer of de backend actief is.')
      } finally {
        setLoading(false)
      }
    }

    fetchTasks()
  }, [])

  async function addTask(e) {
    e.preventDefault()

    const title = newTask.trim()
    if (!title || adding) return

    setAdding(true)

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title })
      })

      if (!response.ok) {
        throw new Error('Failed to add task')
      }

      const task = await response.json()

      setTasks(previousTasks => [...previousTasks, task])
      setNewTask('')
      setError('')
      setFilter('all')
    } catch (error) {
      console.error(error)
      setError('De taak kon niet worden toegevoegd.')
    } finally {
      setAdding(false)
    }
  }

  async function toggleTask(id, completed) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ completed: !completed })
      })

      if (!response.ok) {
        throw new Error('Failed to update task')
      }

      const updatedTask = await response.json()

      setTasks(previousTasks =>
        previousTasks.map(task =>
          task.id === id ? updatedTask : task
        )
      )

      setError('')
    } catch (error) {
      console.error(error)
      setError('De taak kon niet worden bijgewerkt.')
    }
  }

  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete task')
      }

      setTasks(previousTasks =>
        previousTasks.filter(task => task.id !== id)
      )

      setError('')
    } catch (error) {
      console.error(error)
      setError('De taak kon niet worden verwijderd.')
    }
  }

  const completedTasks = tasks.filter(task => task.completed).length
  const activeTasks = tasks.length - completedTasks
  const progress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const filteredTasks = useMemo(() => {
    if (filter === 'active') {
      return tasks.filter(task => !task.completed)
    }

    if (filter === 'completed') {
      return tasks.filter(task => task.completed)
    }

    return tasks
  }, [tasks, filter])

  const filters = [
    { id: 'all', label: 'Alle taken', count: tasks.length },
    { id: 'active', label: 'Actief', count: activeTasks },
    { id: 'completed', label: 'Voltooid', count: completedTasks }
  ]

  return (
    <main className="app-shell">
      <header className="app-header">
        <a className="app-brand" href="/">
          MY DIGITAL SPACE.
        </a>

        <a className="back-home" href="/">
          ← Terug naar overzicht
        </a>
      </header>

      <section className="welcome-section">
        <div className="eyebrow">JOUW PERSOONLIJKE WORKSPACE</div>
        <h1>My Tasks<span>.</span></h1>
        <p>Een rustig overzicht van wat je nog moet doen.</p>
      </section>

      <section className="stats-grid" aria-label="Taakoverzicht">
        <article className="stat-card stat-total">
          <div className="stat-icon">▤</div>
          <div className="stat-label">TOTAAL</div>
          <div className="stat-value">{tasks.length}</div>
          <div className="stat-description">Alle taken</div>
        </article>

        <article className="stat-card stat-active">
          <div className="stat-icon">◷</div>
          <div className="stat-label">ACTIEF</div>
          <div className="stat-value">{activeTasks}</div>
          <div className="stat-description">Nog te doen</div>
        </article>

        <article className="stat-card stat-completed">
          <div className="stat-icon">✓</div>
          <div className="stat-label">VOLTOOID</div>
          <div className="stat-value">{completedTasks}</div>
          <div className="stat-description">Goed bezig!</div>
        </article>
      </section>

      <section className="progress-card">
        <div className="progress-heading">
          <div>
            <h2>Jouw vooruitgang</h2>
            <p>Elke afgeronde taak brengt je dichter bij je doel.</p>
          </div>
          <strong>{progress}%</strong>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-label="Voortgang van je taken"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="progress-caption">
          {completedTasks} van {tasks.length} taken voltooid
        </div>
      </section>

      <section className="tasks-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">JOUW PLANNING</div>
            <h2>Mijn taken</h2>
          </div>
          <span className="task-count">
            {activeTasks} openstaand
          </span>
        </div>

        <form className="add-task-form" onSubmit={addTask}>
          <span className="input-icon">＋</span>
          <input
            type="text"
            placeholder="Welke taak wil je toevoegen?"
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
            aria-label="Nieuwe taak"
            maxLength={200}
          />
          <button type="submit" disabled={!newTask.trim() || adding}>
            {adding ? 'Toevoegen...' : 'Toevoegen'}
          </button>
        </form>

        {error && (
          <div className="error-message" role="alert">
            <span>!</span>
            {error}
          </div>
        )}

        <div className="task-toolbar">
          <div className="filter-tabs" role="group" aria-label="Taken filteren">
            {filters.map(item => (
              <button
                key={item.id}
                type="button"
                className={`filter-button ${filter === item.id ? 'selected' : ''}`}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
                <span>{item.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="task-list">
          {loading ? (
            <div className="empty-state">
              <div className="empty-icon">◌</div>
              <h3>Even geduld...</h3>
              <p>Je taken worden geladen.</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                {filter === 'completed' ? '✓' : '✦'}
              </div>
              <h3>
                {filter === 'completed'
                  ? 'Nog geen voltooide taken'
                  : filter === 'active'
                    ? 'Alles is afgerond!'
                    : 'Je lijst is nog leeg'}
              </h3>
              <p>
                {filter === 'active'
                  ? 'Je hebt momenteel geen openstaande taken.'
                  : 'Voeg hierboven een taak toe om aan de slag te gaan.'}
              </p>
            </div>
          ) : (
            filteredTasks.map(task => (
              <article
                className={`task-item ${task.completed ? 'is-completed' : ''}`}
                key={task.id}
              >
                <button
                  type="button"
                  className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                  onClick={() => toggleTask(task.id, task.completed)}
                  aria-label={
                    task.completed
                      ? `Markeer ${task.title} als actief`
                      : `Markeer ${task.title} als voltooid`
                  }
                >
                  {task.completed && '✓'}
                </button>

                <span className="task-title">
                  {task.title}
                </span>

                <span className="task-status">
                  {task.completed ? 'Voltooid' : 'Te doen'}
                </span>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Verwijder ${task.title}`}
                  title="Taak verwijderen"
                >
                  ×
                </button>
              </article>
            ))
          )}
        </div>
      </section>

      <footer className="app-footer">
        <span>MY DIGITAL SPACE.</span>
        <span>Blijf gefocust. Eén taak tegelijk.</span>
      </footer>
    </main>
  )
}

export default App
