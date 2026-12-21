import { validatePaymentAgreement } from '../validation'

const valid = {
  type: 'recurring',
  description: 'Monthly plan',
  managementUrl: 'https://merchant.example/account',
  amount: 1299,
  interval: 'month',
}

describe('validatePaymentAgreement', () => {
  it('accepts a complete agreement', () => {
    expect(
      validatePaymentAgreement({
        argument: 'paymentAgreement',
        value: valid,
        message: 'invalid',
      })
    ).toBe(true)
  })

  it('accepts no agreement', () => {
    expect(
      validatePaymentAgreement({
        argument: 'paymentAgreement',
        value: undefined,
        message: 'invalid',
      })
    ).toBe(true)
  })

  it.each([
    { ...valid, type: 'weekly' },
    { ...valid, interval: 'week' },
    { ...valid, amount: '12.99' },
    { ...valid, type: 'automaticReload' },
    { ...valid, type: 'deferred' },
  ])('rejects %o', (value) => {
    expect(
      validatePaymentAgreement({
        argument: 'paymentAgreement',
        value,
        message: 'invalid',
      })
    ).toBe(false)
  })
})
