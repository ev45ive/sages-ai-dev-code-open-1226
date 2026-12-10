#!/usr/bin/env node
// Idempotentna konfiguracja środowiska ShopEasy.
// Każdy krok jest pomijany, jeśli jego wejścia nie zmieniły się od ostatniego udanego uruchomienia.
// Stan jest zapisywany w node_modules/.setup-state.json (ignorowany przez git).
//
// Flagi:
//   --force    wykonaj kroki install / generate / db push od nowa (NIE czyści danych)
//   --reseed   wyczyść bazę i zasiej ją ponownie (USUWA zamówienia, koszyki i użytkowników)

import { spawnSync } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const p = (...segments) => resolve(root, ...segments)
const args = new Set(process.argv.slice(2))
const force = args.has('--force')
const reseed = args.has('--reseed')
const statePath = p('node_modules', '.setup-state.json')

const readState = () => {
  try {
    return JSON.parse(readFileSync(statePath, 'utf8'))
  } catch {
    return {}
  }
}
const writeState = (state) => {
  mkdirSync(dirname(statePath), { recursive: true })
  writeFileSync(statePath, JSON.stringify(state, null, 2))
}
const hash = (...files) => {
  const h = createHash('sha256')
  for (const file of files) h.update(existsSync(file) ? readFileSync(file) : '')
  return h.digest('hex')
}
const log = (step, message) => console.log(`[${step}] ${message}`)
const run = (commandLine) => {
  const result = spawnSync(commandLine, { cwd: root, stdio: 'inherit', shell: true })
  if (result.status !== 0) {
    console.error(`Krok nieudany: ${commandLine}`)
    process.exit(result.status ?? 1)
  }
}

const major = Number(process.versions.node.split('.')[0])
if (major < 20) {
  console.error(`Wymagany Node.js 20 lub nowszy (masz ${process.versions.node}).`)
  process.exit(1)
}

const state = force ? {} : readState()
const save = (patch) => writeState(Object.assign(state, patch))

// 1. Zależności npm — tylko gdy zmieniły się package.json lub package-lock.json
const depsHash = hash(p('package.json'), p('package-lock.json'))
if (force || !existsSync(p('node_modules')) || state.depsHash !== depsHash) {
  log('install', 'npm install')
  run('npm install')
  save({ depsHash })
} else {
  log('install', 'pominięte (zależności bez zmian)')
}

// 2. Plik .env — tworzony z .env.example, SESSION_SECRET generowany tylko gdy brak lub za krótki
const envPath = p('.env')
if (!existsSync(envPath)) {
  copyFileSync(p('.env.example'), envPath)
  log('env', 'utworzono .env z .env.example')
}
let envText = readFileSync(envPath, 'utf8')
const currentSecret = envText.match(/^SESSION_SECRET="?([^"\r\n]*)"?/m)?.[1] ?? ''
if (currentSecret.length < 32) {
  const secret = randomBytes(32).toString('hex')
  envText = /^SESSION_SECRET=/m.test(envText)
    ? envText.replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET="${secret}"`)
    : `${envText}\nSESSION_SECRET="${secret}"\n`
  writeFileSync(envPath, envText)
  log('env', 'wygenerowano SESSION_SECRET')
} else {
  log('env', 'pominięte (SESSION_SECRET ustawiony)')
}
if (!/^WORKSHOP_MODE="?true"?/m.test(envText)) {
  console.warn('[env] UWAGA: WORKSHOP_MODE nie jest ustawiony na "true" — seed się nie uruchomi.')
}
const dbUrl = envText.match(/^DATABASE_URL="?([^"\r\n]+)"?/m)?.[1] ?? 'file:./workshop.db'
const dbFile = resolve(root, dbUrl.replace(/^file:/, ''))

// 3. Klient Prisma — tylko gdy zmienił się schemat albo klient nie istnieje
const schemaHash = hash(p('prisma', 'schema.prisma'))
const clientExists = existsSync(p('node_modules', '.prisma', 'client', 'index.js'))
if (force || !clientExists || state.generateHash !== schemaHash) {
  log('prisma', 'prisma generate')
  run('npx prisma generate')
  save({ generateHash: schemaHash })
} else {
  log('prisma', 'generate pominięte (schemat bez zmian)')
}

// 4. Schemat bazy — tylko gdy brak pliku bazy albo zmienił się schemat
if (force || !existsSync(dbFile) || state.dbPushHash !== schemaHash) {
  log('db', 'prisma db push')
  run('npx prisma db push')
  save({ dbPushHash: schemaHash })
} else {
  log('db', 'db push pominięte (schemat bez zmian)')
}

// 5. Dane startowe — seed czyści bazę, więc uruchamiamy go tylko gdy baza nie ma produktów
const { default: Database } = await import('better-sqlite3')
const productCount = (() => {
  if (!existsSync(dbFile)) return 0
  try {
    const db = new Database(dbFile, { readonly: true })
    const { n } = db.prepare('SELECT COUNT(*) AS n FROM Product').get()
    db.close()
    return n
  } catch {
    return 0
  }
})()
if (productCount === 0 || reseed) {
  if (reseed && productCount > 0) {
    console.warn('[seed] UWAGA: --reseed usunie wszystkie dane (zamówienia, koszyki, użytkowników).')
  }
  log('seed', 'npm run seed')
  run('npm run seed')
} else {
  log('seed', `pominięte (w bazie jest już ${productCount} produktów)`)
}

log('done', 'gotowe. Uruchom: npm run dev  →  http://localhost:3000')
