import fs from 'fs'
import path from 'path'
import { ProgramKey, getProgramByKey } from './programs'

export function getAgentSystemPrompt(programKey: ProgramKey): string {
  const program = getProgramByKey(programKey)
  if (!program) throw new Error(`Unknown program: ${programKey}`)

  const agentPath = path.join(process.cwd(), 'agents', program.agentFile)
  const raw = fs.readFileSync(agentPath, 'utf-8')

  // Strip YAML frontmatter (--- ... ---) and return only the body
  const withoutFrontmatter = raw.replace(/^---[\s\S]*?---\n/, '')
  return withoutFrontmatter.trim()
}
