declare global {
  interface Window {
    ApplePaySession?: ApplePaySession
  }
}

export const browserSupportsApplePay = () => {
  let isSupported = false
  try {
    isSupported =
      window.ApplePaySession &&
      ApplePaySession.canMakePayments() &&
      ApplePaySession.supportsVersion(3)
  } catch {
    // Apple Pay not supported and/or not a secure context
  }
  return isSupported
}

// Recurring, automatic reload and deferred payment requests need version 14
export const detectSupportedVersion = (hasPaymentAgreement = false) => {
  if (hasPaymentAgreement && ApplePaySession.supportsVersion(14)) {
    return 14
  }
  if (ApplePaySession.supportsVersion(5)) {
    return 5
  }
  if (ApplePaySession.supportsVersion(4)) {
    return 4
  }
  if (ApplePaySession.supportsVersion(3)) {
    return 3
  }
  return null
}
