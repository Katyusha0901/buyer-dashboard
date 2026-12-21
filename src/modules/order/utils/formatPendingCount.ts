const pluralRules = new Intl.PluralRules('ru-RU')

export function formatPendingCount(count: number): string {
  const form = pluralRules.select(count)
  const noun = form === 'one' ? 'позицию' : form === 'few' ? 'позиции' : 'позиций'
  return `${count}\u00a0${noun}`
}
