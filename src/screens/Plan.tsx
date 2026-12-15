import { DndContext, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ChevronRight, Menu, MinusCircle, Plus } from 'lucide-react'
import type { ExerciseDef } from '../data/exercises'
import { toast } from 'sonner'
import { exerciseById, useApp } from '../data/store'
import { ExerciseTile } from '../components/ExerciseTile'
import { back, useUi } from '../ui/nav'

export function Plan() {
  const plan = useApp((s) => s.plan)
  const setPlan = useApp((s) => s.setPlan)
  const custom = useApp((s) => s.customExercises)
  const ui = useUi()
  const sensors = useSensors(useSensor(PointerSensor), useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }))

  const remove = (id: string) => {
    const index = plan.indexOf(id)
    setPlan(plan.filter((x) => x !== id))
    toast('התרגיל הוסר מהתוכנית', {
      action: {
        label: 'ביטול',
        onClick: () => {
          const now = useApp.getState().plan
          if (!now.includes(id)) setPlan([...now.slice(0, index), id, ...now.slice(index)])
        },
      },
    })
  }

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
              <PlanRow key={id} ex={exerciseById(id, custom)} onRemove={() => remove(id)} />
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
    <li
      ref={setNodeRef}
      className="row row-static plan-row"
      data-dragging={isDragging || undefined}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button className="icon-btn danger" onClick={onRemove} aria-label={`הסרת ${ex.name}`}>
        <MinusCircle size={22} />
      </button>
      <ExerciseTile ex={ex} size="sm" />
      <span className="row-main">
        <span className="row-title">{ex.name}</span>
        <span className="row-sub en">{ex.nameEn}</span>
      </span>
      <button className="icon-btn grip" {...attributes} {...listeners} aria-label={`גרירת ${ex.name}`}>
        <Menu size={22} />
      </button>
    </li>
  )
}
