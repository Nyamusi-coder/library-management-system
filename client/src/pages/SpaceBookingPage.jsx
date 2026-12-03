import { useState } from 'react'

const SPACES = [
  'Study Room A',
  'Study Room B',
  'Group Discussion Room',
  'Computer Lab',
  'Quiet Reading Area',
]

function todayString() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

export default function SpaceBookingPage() {
  const [space, setSpace] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [error, setError] = useState(null)
  const [confirmation, setConfirmation] = useState(null)

  function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setConfirmation(null)

    if (endTime <= startTime) {
      setError('The end time must be after the start time.')
      return
    }

    // The API has no booking endpoint yet, so the request is only
    // validated and confirmed here on the page.
    setConfirmation({ space, date, startTime, endTime })
    setSpace('')
    setDate('')
    setStartTime('')
    setEndTime('')
  }

  return (
    <main className="container">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Book a space</h1>

        <label className="form-field">
          Space
          <select
            value={space}
            onChange={(e) => setSpace(e.target.value)}
            required
          >
            <option value="">Choose a space...</option>
            {SPACES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          Date
          <input
            type="date"
            value={date}
            min={todayString()}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <div className="form-row">
          <label className="form-field">
            Start time
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </label>

          <label className="form-field">
            End time
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </label>
        </div>

        {error && <p className="form-error">{error}</p>}

        {confirmation && (
          <p className="form-success">
            Booking request received: {confirmation.space} on{' '}
            {confirmation.date}, {confirmation.startTime} to{' '}
            {confirmation.endTime}.
          </p>
        )}

        <button type="submit" className="btn">
          Submit booking
        </button>
      </form>
    </main>
  )
}