import { FileSpreadsheet, FileText, MessageSquare, NotebookPen } from 'lucide-react'
import type { FinderRequest, InputType, Prefs, Tokens } from './types'

export const inputs = {
  excel: { name: 'Excel', subtitle: 'Spreadsheets and calculations', icon: FileSpreadsheet },
  pdf: { name: 'PDF', subtitle: 'Reports and summaries', icon: FileText },
  word: { name: 'Word', subtitle: 'Letters and memos', icon: NotebookPen },
  prompt: { name: 'No file', subtitle: 'Questions and requests', icon: MessageSquare },
}
export const organizations = {
  municipality: 'Municipality', ministry: 'Ministry', agency: 'Public agency', university: 'Public university',
  hospital: 'Public hospital', employee: 'Public employee',
}
export const complexity = { simple: 'Simple', standard: 'Standard', complex: 'Complex' }
export const tokenLabels: Record<Tokens, string> = { 300: 'Short', 1000: 'Medium', 1500: 'Long', 2000: 'Very long' }
export const tokenOptions = [300, 1000, 1500, 2000] as const
export const initial: FinderRequest = { organization: 'municipality', input_type: 'excel', task: 'data_analysis',
  complexity: 'standard', min_quality: 50, max_latency: 10, min_throughput: 25, output_tokens: null,
  energy_priority: 1, carbon_priority: 1, water_priority: 1, employees: 50, daily_requests: 10, working_days: 220,
  quality_weight: .4, performance_weight: .2, sustainability_weight: .4 }
export const initialPrefs: Prefs = { language: 'any', level: 'any', budget: 'any', certificate: false }
export const examples: { label: string; fields: Partial<FinderRequest> & { input_type: InputType; task: string } }[] = [
  { label: 'Municipal analysis', fields: { organization: 'municipality', input_type: 'excel', task: 'data_analysis' } },
  { label: 'Agency summary', fields: { organization: 'agency', input_type: 'pdf', task: 'summary', complexity: 'complex',
    min_quality: 45, max_latency: 15 } },
  { label: 'Ministry letter', fields: { organization: 'ministry', input_type: 'word', task: 'letter',
    min_quality: 55, max_latency: 20 } },
  { label: 'Employee question', fields: { organization: 'employee', input_type: 'prompt', task: 'question',
    complexity: 'simple', min_quality: 45, max_latency: 5, min_throughput: 35 } },
]
