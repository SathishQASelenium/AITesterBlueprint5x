import Modal from './Modal'

const SHORTCUTS = [
  ['N', 'Add a new job'],
  ['/', 'Focus the search bar'],
  ['?', 'Show this shortcuts help'],
  ['Esc', 'Close any dialog or drawer'],
  ['Enter / Space', 'Open the focused card'],
  ['Tab', 'Move between cards and controls'],
  ['↑ / ↓', 'Move a card within a column (keyboard drag)'],
  ['← / →', 'Move a card between columns (keyboard drag)'],
  ['Space', 'Pick up or drop a card (keyboard drag)'],
]

export default function ShortcutsModal({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Keyboard shortcuts" size="max-w-md">
      <table className="w-full text-sm">
        <tbody>
          {SHORTCUTS.map(([keys, description]) => (
            <tr key={keys} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
              <td className="py-2 pr-3">
                <kbd className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-mono text-xs text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                  {keys}
                </kbd>
              </td>
              <td className="py-2 text-slate-600 dark:text-slate-300">{description}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-slate-400">
        Shortcuts are ignored while you are typing in a field.
      </p>
    </Modal>
  )
}
