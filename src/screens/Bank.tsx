import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { GROUP_NAMES, GROUP_ORDER, type ExerciseDef } from '../data/exercises'
import { allExercises, uid, useApp } from '../data/store'
import { ExerciseTile } from '../components/ExerciseTile'
import { Sheet } from '../components/Sheet'
import { useUi } from '../ui/nav'
import type { ExerciseGroup } from '../data/exercises'

/** What a new exercise's illustration highlights, by the area she picks */
const GROUP_DEFAULTS: Record<ExerciseGroup, Pick<ExerciseDef, 'primary' | 'secondary' | 'view' | 'crop'>> = {
  legs: { primary: ['quads'], secondary: ['hamstrings'], view: 'front', crop: 'lower' },
  glutes: { primary: ['glutes'], secondary: ['hamstrings'], view: 'back', crop: 'lower' },
  back: { primary: ['lats', 'upperBack'], secondary: [], view: 'back', crop: 'upper' },
  chest: { primary: ['chest'], secondary: ['shoulders'], view: 'front', crop: 'upper' },
  shoulders: { primary: ['shoulders'], secondary: [], view: 'front', crop: 'upper' },
  arms: { primary: ['biceps', 'triceps'], secondary: ['forearms'], view: 'front', crop: 'upper' },
  core: { primary: ['abs'], secondary: ['obliques'], view: 'front', crop: 'upper' },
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

  const taken = (id: string) =>
    mode === 'plan' ? plan.includes(id) : plan.includes(id) || !!active?.exercises.some((e) => e.exerciseId === id)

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
        {q.trim() ? (
          <div className="bank-new">
            <p className="block-title">תרגיל חדש: “{q.trim()}”. איזה אזור הוא מחזק?</p>
            <div className="group-chips">
              {GROUP_ORDER.map((g) => (
                <button
                  key={g}
                  className="group-chip"
                  onClick={() => {
                    const def: ExerciseDef = { id: `c-${uid()}`, name: q.trim(), nameEn: '', group: g, ...GROUP_DEFAULTS[g], custom: true }
                    addCustom(def)
                    add(def.id)
                  }}
                >
                  {GROUP_NAMES[g]}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="muted small center bank-tip">לא מצאת? מקלידים את השם בחיפוש ויוצרים תרגיל חדש</p>
        )}
      </div>
    </Sheet>
  )
}
