import { calculateFine } from './fine-calculator'

describe('calculateFine', () => {
  const dueDate = new Date('2026-12-01T00:00:00.000Z')

  it('returns 0 for an on-time return', () => {
    const returnedEarly = new Date('2026-11-29T10:00:00.000Z')
    const returnedOnDueDate = new Date('2026-12-01T00:00:00.000Z')

    expect(calculateFine(dueDate, returnedEarly, 0.5)).toBe(0)
    expect(calculateFine(dueDate, returnedOnDueDate, 0.5)).toBe(0)
  })

  it('charges the daily rate for each day a return is late', () => {
    const threeDaysLate = new Date('2026-12-04T00:00:00.000Z')

    expect(calculateFine(dueDate, threeDaysLate, 0.5)).toBe(1.5)
  })

  it('counts a partly started day as a full day', () => {
    const fiveHoursLate = new Date('2026-12-01T05:00:00.000Z')

    expect(calculateFine(dueDate, fiveHoursLate, 2)).toBe(2)
  })

  it('rejects a negative rate', () => {
    const late = new Date('2026-12-03T00:00:00.000Z')

    expect(() => calculateFine(dueDate, late, -1)).toThrow(RangeError)
  })
})