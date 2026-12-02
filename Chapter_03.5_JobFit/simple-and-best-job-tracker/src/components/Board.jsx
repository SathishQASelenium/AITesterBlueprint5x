import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { STATUSES, STATUS_IDS } from '../constants'
import Column from './Column'
import JobCard from './JobCard'

function statusOfTarget(over) {
  if (!over) return null
  const id = String(over.id)
  if (id.startsWith('column-')) return id.slice('column-'.length)
  const job = over.data?.current?.job
  return job ? job.status : null
}

/**
 * Left/Right jump to the neighbouring column; Up/Down keep dnd-kit's default
 * within-column reordering. This makes the board fully usable from the keyboard.
 */
function boardKeyboardCoordinates(event, args) {
  const { active, collisionRect, droppableRects, over } = args.context
  if (!collisionRect) return undefined

  if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
    event.preventDefault()
    const fallback = active?.data?.current?.job?.status
    const current = statusOfTarget(over) || fallback
    const currentIndex = STATUS_IDS.indexOf(current)
    if (currentIndex === -1) return undefined
    const delta = event.code === 'ArrowRight' ? 1 : -1
    const nextIndex = Math.min(
      Math.max(currentIndex + delta, 0),
      STATUS_IDS.length - 1,
    )
    if (nextIndex === currentIndex) return undefined
    const rect = droppableRects.get(`column-${STATUS_IDS[nextIndex]}`)
    if (!rect) return undefined
    return { x: rect.left + rect.width / 2, y: rect.top + 48 }
  }

  return sortableKeyboardCoordinates(event, args)
}

export default function Board({ grouped, onMove, onOpen, onDelete }) {
  const [activeJob, setActiveJob] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: boardKeyboardCoordinates }),
  )

  function resolveDrop(over) {
    if (!over) return null
    const overId = String(over.id)
    if (overId.startsWith('column-')) {
      return { status: overId.slice('column-'.length), index: null }
    }
    const overJob = over.data?.current?.job
    if (overJob) {
      const columnJobs = grouped[overJob.status] || []
      const index = columnJobs.findIndex((j) => j.id === overJob.id)
      return { status: overJob.status, index: index < 0 ? null : index }
    }
    return null
  }

  function handleDragEnd({ active, over }) {
    setActiveJob(null)
    if (!over || active.id === over.id) return
    const job = active.data?.current?.job
    const target = resolveDrop(over)
    if (!job || !target) return

    const columnJobs = grouped[target.status] || []
    const currentIndex = columnJobs.findIndex((j) => j.id === job.id)
    let index = target.index
    if (index == null) index = columnJobs.length
    if (
      job.status === target.status &&
      currentIndex !== -1 &&
      index > currentIndex
    ) {
      index -= 1
    }
    onMove(job.id, target.status, index)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={({ active }) =>
        setActiveJob(active.data?.current?.job || null)
      }
      onDragCancel={() => setActiveJob(null)}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full gap-3 overflow-x-auto pb-3">
        {STATUSES.map((status) => (
          <Column
            key={status.id}
            status={status}
            jobs={grouped[status.id] || []}
            onOpen={onOpen}
            onDelete={onDelete}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeJob ? (
          <div className="w-72 rotate-1 cursor-grabbing opacity-95 shadow-xl">
            <JobCard job={activeJob} onOpen={() => {}} onDelete={() => {}} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
