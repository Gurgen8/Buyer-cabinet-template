// Fails the build if the invoice PDF referenced by order.json is missing,
// so a broken "Скачать счёт" button can never be deployed.
import { existsSync, readFileSync } from 'node:fs'

const order = JSON.parse(readFileSync(new URL('../src/data/order.json', import.meta.url), 'utf8'))
const file = new URL(`../public${order.invoice.url}`, import.meta.url)
if (!existsSync(file)) {
  console.error(`✗ Invoice PDF not found: public${order.invoice.url}`)
  process.exit(1)
}
const head = readFileSync(file).subarray(0, 5).toString()
if (head !== '%PDF-') {
  console.error(`✗ public${order.invoice.url} is not a PDF`)
  process.exit(1)
}
console.log(`✓ Invoice PDF present: public${order.invoice.url}`)
