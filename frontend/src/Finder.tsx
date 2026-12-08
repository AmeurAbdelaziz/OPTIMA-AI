import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react'
import { api, useApi } from './api'
import { complexity, examples, initial, initialPrefs, inputs, organizations, tokenLabels, tokenOptions } from './settings'
import { Card, Input, PageTitle, Select, State, metricIcons, metricNames, metrics, number } from './ui'
import type { FinderRequest, InputType, Prefs, PromptDraft, PromptIntent, Recommendation, Task, Tokens } from './types'

type AdvancedProps = {
  request: FinderRequest; setRequest: (value: FinderRequest) => void; prefs: Prefs; setPrefs: (value: Prefs) => void
  onResult: (request: FinderRequest, result: Recommendation, interpretation?: PromptIntent) => void
}

const defaultTasks: Record<InputType, string> = { excel: 'data_analysis', pdf: 'summary', word: 'draft', prompt: 'question' }
const quickTasks: Task[] = [
  { id: 'data_analysis', label: 'Analyze data', inputs: ['excel', 'prompt'], benchmarks: [] },
  { id: 'formula', label: 'Create spreadsheet formulas', inputs: ['excel', 'prompt'], benchmarks: [] },
  { id: 'summary', label: 'Summarize a document', inputs: ['pdf', 'prompt'], benchmarks: [] },
  { id: 'letter', label: 'Write an administrative letter', inputs: ['word', 'prompt'], benchmarks: [] },
  { id: 'draft', label: 'Draft a memo', inputs: ['word', 'prompt'], benchmarks: [] },
  { id: 'extraction', label: 'Extract information', inputs: ['pdf', 'excel', 'word', 'prompt'], benchmarks: [] },
  { id: 'question', label: 'Answer a question', inputs: ['excel', 'pdf', 'word', 'prompt'], benchmarks: [] },
]

export function Finder({ request, setRequest, ...props }: AdvancedProps & {
  draft: PromptDraft; setDraft: (value: PromptDraft) => void
}) {
  const [advanced, setAdvanced] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const tasks = useApi<Task[]>('/tasks')
  const available = (tasks.data || quickTasks).filter(task => task.inputs.includes(request.input_type))
  const patch = <K extends keyof FinderRequest>(key: K, value: FinderRequest[K]) => setRequest({ ...request, [key]: value })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      props.onResult(request, await api<Recommendation>('/recommend', request))
    } catch (error) {
      setError((error as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (advanced) return <>
    <div><button type="button" className="button subtle" onClick={() => setAdvanced(false)}>
      <ArrowLeft size={16} /> Back to quick choices
    </button></div>
    <AdvancedFinder {...props} request={request} setRequest={setRequest} />
  </>

  return <div className="quick-finder">
    <PageTitle title="Find the right AI" description="Choose an input and task to compare available models." />
    <Card className="quick-finder-card">
      <form onSubmit={submit}>
        <fieldset className="quick-finder-fields" disabled={busy}>
          <fieldset><legend>Input type</legend>
            <div className="input-cards quick-input-cards">
              {Object.entries(inputs).map(([key, option]) =>
                <button key={key} type="button" aria-pressed={request.input_type === key}
                  onClick={() => {
                    const inputType = key as InputType
                    setRequest({ ...request, input_type: inputType, task: defaultTasks[inputType] })
                  }}>
                  <option.icon size={19} />
                  <strong>{key === 'prompt' ? 'No file' : option.name}</strong>
                </button>)}
            </div>
          </fieldset>
          <div className="fields">
            <Select label="Task" value={request.task} onChange={value => patch('task', value)}>
              {available.map(task => <option key={task.id} value={task.id}>{task.label}</option>)}
            </Select>
            <Select label="Organization" value={request.organization} onChange={value => patch('organization', value)}>
              {Object.entries(organizations).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </Select>
            <Select label="Complexity" value={request.complexity} onChange={value => patch('complexity', value as FinderRequest['complexity'])}>
              {Object.entries(complexity).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </Select>
            <Select label="Response length" value={request.output_tokens ?? ''} onChange={value => patch('output_tokens', value ? Number(value) as Tokens : null)}>
              <option value="">Automatic</option>{tokenOptions.map(n => <option key={n} value={n}>{tokenLabels[n]}</option>)}
            </Select>
          </div>
        </fieldset>
        {error && <State error={error} />}
        <div className="form-actions quick-actions">
          <button type="button" className="button subtle" disabled={busy} onClick={() => setAdvanced(true)}>More settings</button>
          <button type="submit" className="button primary" disabled={busy}>
            <Sparkles size={17} /> {busy ? 'Comparing models…' : 'Compare AI models'}
          </button>
        </div>
      </form>
    </Card>
  </div>
}
export function Preferences({ value, onChange }: { value: Prefs; onChange: (value: Prefs) => void }) {
  return <div className="fields">
    <Select label="Langue des ressources" value={value.language} onChange={language => onChange({ ...value, language: language as Prefs['language'] })}>
      <option value="any">Toutes</option><option value="fr">FranÃ§ais</option><option value="en">Anglais</option></Select>
    <Select label="Niveau" value={value.level} onChange={level => onChange({ ...value, level: level as Prefs['level'] })}>
      <option value="any">Tous</option><option value="beginner">DÃ©butant</option><option value="intermediate">IntermÃ©diaire</option>
      <option value="advanced">AvancÃ©</option></Select>
    <Select label="Budget de formation" value={value.budget} onChange={budget => onChange({ ...value, budget: budget as Prefs['budget'] })}>
      <option value="any">IndiffÃ©rent</option><option value="free">AccÃ¨s gratuit vÃ©rifiÃ©</option></Select>
    <label className="check"><input type="checkbox" checked={value.certificate}
      onChange={event => onChange({ ...value, certificate: event.target.checked })} /> Certification ou badge</label>
  </div>
}

function AdvancedFinder({ request, setRequest, prefs, setPrefs, onResult }: AdvancedProps) {
  const tasks = useApi<Task[]>('/tasks')
  const [stage, setStage] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const steps = ['Your use case', 'QualitÃ© et impact', 'Volume and learning']
  const patch = <K extends keyof FinderRequest>(key: K, value: FinderRequest[K]) => setRequest({ ...request, [key]: value })
  const available = (tasks.data || quickTasks).filter(task => task.inputs.includes(request.input_type))
  const annual = request.employees * request.daily_requests * request.working_days
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (stage < 2) { setStage(stage + 1); return }
    setBusy(true)
    setError('')
    try { onResult(request, await api<Recommendation>('/recommend', request)) }
    catch (error) { setError((error as Error).message) }
    finally { setBusy(false) }
  }
  return <>
    <PageTitle title="Find the right AI" description="DÃ©finissez une tÃ¢che et ses seuils pour trouver le meilleur compromis." />
    <div className="example-row"><span>ScÃ©narios</span>{examples.map(example => <button type="button" key={example.label}
      className="button secondary compact" disabled={busy} onClick={() => { setRequest({ ...initial, ...example.fields }); setStage(0); setError('') }}>
      {example.label}</button>)}</div>
    {!tasks.data ? <State error={tasks.error} retry={tasks.error ? tasks.refresh : undefined} /> : <div className="form-layout">
      <Card title={steps[stage]} subtitle="Configuration du scÃ©nario administratif"
        action={<button className="button subtle compact" type="button" disabled={busy} onClick={() => {
          setStage(0); setRequest(initial); setPrefs(initialPrefs); setError('')
        }}><RotateCcw size={15} /> RÃ©initialiser</button>}>
        <ol className="steps">{steps.map((name, i) => <li key={name} className={stage === i ? 'current' : stage > i ? 'done' : ''}
          aria-current={stage === i ? 'step' : undefined}><span>{stage > i ? <Check size={14} /> : i + 1}</span>{name}</li>)}</ol>
        <form onSubmit={submit}>
          {stage === 0 && <div className="stack">
            <Select label="Organization" value={request.organization} onChange={value => patch('organization', value)}>
              {Object.entries(organizations).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</Select>
            <fieldset><legend>Type dâ€™entrÃ©e</legend><div className="input-cards">{Object.entries(inputs).map(([key, option]) =>
              <button type="button" key={key} aria-pressed={request.input_type === key} onClick={() => {
                const next = key as InputType
                setRequest({ ...request, input_type: next, task: defaultTasks[next] })
              }}><option.icon size={21} /><strong>{option.name}</strong><small>{option.subtitle}</small></button>)}</div>
              <p className="muted help">Le type dâ€™entrÃ©e sert Ã  sÃ©lectionner une tÃ¢che. Aucun document Ã  joindre.</p></fieldset>
            <div className="fields"><Select label="TÃ¢che administrative" value={request.task} onChange={value => patch('task', value)}>
              {available.map(task => <option key={task.id} value={task.id}>{task.label}</option>)}</Select>
              <Select label="ComplexitÃ©" value={request.complexity} onChange={value => patch('complexity', value as FinderRequest['complexity'])}>
                {Object.entries(complexity).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</Select></div>
          </div>}
          {stage === 1 && <div className="stack">
            <div className="fields"><Input label="QualitÃ© minimale / 100" value={request.min_quality} onChange={v => patch('min_quality', v)} min={0} max={100} />
              <Input label="DÃ©lai maximal avant la rÃ©ponse (s)" value={request.max_latency} onChange={v => patch('max_latency', v)} min={.001} max={600} step={.001} />
              <Input label="DÃ©bit minimal (tokens/s)" value={request.min_throughput} onChange={v => patch('min_throughput', v)} min={0} max={1000} />
              <Select label="Budget de tokens gÃ©nÃ©rÃ©s" value={request.output_tokens ?? ''} onChange={v => patch('output_tokens', v ? Number(v) as Tokens : null)}>
                <option value="">Automatic</option>{tokenOptions.map(n => <option key={n} value={n}>{tokenLabels[n]} Â· {n}</option>)}
              </Select></div>
            <fieldset><legend>PrioritÃ©s environnementales</legend>{metrics.map(metric => {
              const key = `${metric}_priority` as const
              const Icon = metricIcons[metric]
              return <label key={metric} className="slider"><span><Icon size={17} /> {metricNames[metric]} <span className="range-value">{request[key]} / 10</span></span>
                <input type="range" min={0} max={10} value={request[key]} onChange={event => patch(key, event.target.valueAsNumber)} /></label>
            })}</fieldset>
            <details><summary>PrioritÃ©s de la stratÃ©gie pondÃ©rÃ©e</summary><div className="fields detail-body">
              {([['quality_weight', 'QualitÃ©'], ['performance_weight', 'Performance'], ['sustainability_weight', 'DurabilitÃ©']] as const)
                .map(([key, label]) => <Input key={key} label={label} value={request[key]} onChange={v => patch(key, v)} min={0} max={1} step={.05} />)}
            </div></details>
          </div>}
          {stage === 2 && <div className="stack"><div className="fields">
            <Input label="Nombre dâ€™employÃ©s" value={request.employees} onChange={v => patch('employees', v)} min={1} max={1000000} />
            <Input label="Demandes / employÃ© / jour" value={request.daily_requests} onChange={v => patch('daily_requests', v)} min={.1} max={10000} step={.1} />
            <Input label="Jours travaillÃ©s / an" value={request.working_days} onChange={v => patch('working_days', v)} min={1} max={366} />
          </div><div><h3>PrÃ©fÃ©rences de formation</h3><Preferences value={prefs} onChange={setPrefs} /></div></div>}
          {error && <State error={error} />}
          <div className="form-actions">{stage > 0 && <button className="button secondary" type="button" disabled={busy}
            onClick={() => setStage(stage - 1)}><ArrowLeft size={16} /> Retour</button>}
            <button className="button primary" type="submit" disabled={busy}>{stage === 2 ? <Sparkles size={17} /> : null}
              {busy ? 'Calcul en coursâ€¦' : stage === 2 ? 'Find the right AI' : 'Continuer'}<ArrowRight size={17} /></button></div>
        </form>
      </Card>
      <Card className="sticky-card" title="RÃ©capitulatif" action={<SlidersHorizontal size={19} />}>
        <dl className="summary-list"><dt>Organization</dt><dd>{organizations[request.organization as keyof typeof organizations]}</dd>
          <dt>EntrÃ©e</dt><dd>{inputs[request.input_type].name}</dd>
          <dt>TÃ¢che</dt><dd>{available.find(task => task.id === request.task)?.label}</dd>
          <dt>ComplexitÃ©</dt><dd>{complexity[request.complexity]}</dd>
          <dt>QualitÃ© minimale</dt><dd>{number(request.min_quality)} / 100</dd>
          <dt>Latence maximale</dt><dd>{number(request.max_latency)} s</dd>
          <dt>DÃ©bit minimal</dt><dd>{number(request.min_throughput)} t/s</dd>
          <dt>Sortie</dt><dd>{request.output_tokens ?? 'Automatic'}</dd>
          <dt>Ã‰lectricitÃ© / Carbone / Eau</dt><dd>{request.energy_priority} / {request.carbon_priority} / {request.water_priority}</dd>
          <dt>Demandes annuelles</dt><dd>{Number.isFinite(annual) ? number(annual, 0) : 'â€”'}</dd>
        </dl>
      </Card>
    </div>}
  </>
}
