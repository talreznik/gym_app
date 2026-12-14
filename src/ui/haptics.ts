/*
  A light tap of the phone's vibration motor, as confirmation.
  iPhone (iOS 18+): Safari gives a haptic when a switch is toggled, so we toggle a hidden one.
  Android: the Vibration API. Elsewhere: nothing. Must be called from a tap handler.
*/
export function haptic() {
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(12)
      return
    }
    const label = document.createElement('label')
    label.ariaHidden = 'true'
    label.style.display = 'none'
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.setAttribute('switch', '')
    label.appendChild(input)
    document.head.appendChild(label)
    label.click()
    label.remove()
  } catch {
    /* no haptics here */
  }
}
