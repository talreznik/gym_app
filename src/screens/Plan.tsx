import { DndContext, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ChevronRight, GripVertical, MinusCircle, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { GROUP_NAMES, GROUP_ORDER, type ExerciseDef } from '../data/exercises'
import { allExercises, exerciseById, uid, useApp } from '../data/store'
import { ExerciseTile } from '../components/ExerciseTile'
import { Sheet } from '../components/Sheet'
import { back, useUi } from '../ui/nav'

export function Plan() {
  const plan = useApp((s) => s.plan)
  const setPlan = useApp((s) => s.setPlan)
  const custom = useApp((s) => s.customExercises)
  const ui = useUi()
  const sensors = useSensors(useSensor(PointerSensor), useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }))

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return
    setPlan(arrayMove(plan, plan.indexOf(String(e.active.id)), plan.indexOf(String(e.over.id))))
  }

  return (
    <main className="screen">
      <header className="page-head with-back">
        <button className="back" onClick={() => back('/settings')} aria-label="חזרה">
          <ChevronRight size={26} />
        </button>
        <div>
          <h1 className="page-title">התוכנית שלי</h1>
          <p className="page-sub">גררי כדי לשנות סדר</p>
        </div>
      </header>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={plan} strategy={verticalListSortingStrategy}>
          <ul className="list card">
            {plan.map((id) => (
              <PlanRow key={id} ex={exerciseById(id, custom)} onRemove={() => setPlan(plan.filter((x) => x !== id))} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      <button className="btn btn-quiet btn-block" onClick={() => ui.set({ bankOpen: 'plan' })}>
        <Plus size={20} /> הוספת תרגיל
      </button>
    </main>
  )
}

function PlanRow({ ex, onRemove }: { ex: ExerciseDef; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: ex.id })
  return (
    <li ref={setNodeRef} className="row row-static plan-row" data-dragging={isDragging || undefined} style={{ transform: CSS.Transform.toString(transform), transition }}>
      <button className="icon-btn danger" onClick={onRemove} aria-label={`הסרת ${ex.name}`}>
        <MinusCircle size={22} />
      </button>
      <ExerciseTile ex={ex} size="sm" />
      <span className="row-main">
        <span className="row-title">{ex.name}</span>
        <span className="row-sub en">{ex.nameEn}</span>
      </span>
      <button className="icon-btn grip" {...attributes} {...listeners} aria-label={`גרירת ${ex.name}`}>
        <GripVertical size={22} />
      </button>
    </li>
  )
}

export function BankSheet() {
  const mode = useUi((s) => s.bankOpen)
  const set = useUi((s) => s.set)
  const plan = useApp((s) => s.plan)
  const setPlan = useApp((s) => s.setPlan)
  const addOneOff = useApp((s) => s.addOneOff)
  const addCustom = useApp((s) => s.addCustomExercise)
  const custom = useApp((s) => s.customExercises)
  const active = useApp((s) => s.workouts.find((w) => w.id === s.activeId))
  const [q, setQ] = useState('')

  const list = useMemo(() => {
    const all = allExercises(custom)
    const term = q.trim().toLowerCase()
    return term ? all.filter((e) => e.name.includes(term) || e.nameEn.toLowerCase().includes(term)) : all
  }, [q, custom])

  const taken = (id: string) => (mode === 'plan' ? plan.includes(id) : plan.includes(id) || !!active?.exercises.some((e) => e.exerciseId === id))

  const add = (id: string) => {
    if (mode === 'plan') setPlan([...plan, id])
    else {
      addOneOff(id)
      set({ openExercise: id })
    }
    set({ bankOpen: false })
    setQ('')
  }

  return (
    <Sheet
      open={!!mode}
      onClose={() => set({ bankOpen: false })}
      title={mode === 'plan' ? 'הוספת תרגיל לתוכנית' : 'תרגיל לאימון הזה בלבד'}
      subtitle={mode === 'workout' ? 'התוכנית הקבועה שלך לא תשתנה' : undefined}
    >
      <div className="bank">
        <label className="search">
          <Search size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש תרגיל" enterKeyHint="search" />
        </label>
        {GROUP_ORDER.map((g) => {
          const items = list.filter((e) => e.group === g)
          if (!items.length) return null
          return (
            <section key={g} className="bank-group">
              <h3 className="block-title">{GROUP_NAMES[g]}</h3>
              <ul className="list">
                {items.map((e) => (
                  <li key={e.id}>
                    <button className="row" disabled={taken(e.id)} onClick={() => add(e.id)}>
                      <ExerciseTile ex={e} size="sm" />
                      <span className="row-main">
                        <span className="row-title">{e.name}</span>
                        <span className="row-sub en">{e.nameEn}</span>
                      </span>
                      <span className="row-add">{taken(e.id) ? 'כבר ברשימה' : <Plus size={22} />}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
        {q.trim() && (
          <button
            className="btn btn-quiet btn-block"
            onClick={() => {
              const def: ExerciseDef = { id: `c-${uid()}`, name: q.trim(), nameEn: '', group: 'core', primary: [], secondary: [], view: 'front', crop: 'upper', custom: true }
              addCustom(def)
              add(def.id)
            }}
          >
            <Plus size={20} /> יצירת תרגיל חדש: “{q.trim()}”
          </button>
        )}
      </div>
    </Sheet>
  )
}
