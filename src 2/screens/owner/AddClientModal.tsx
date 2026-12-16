import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { TextField } from '../../components/ui/TextField'

/** Desktop version of Add client: a pop-up over the dimmed dashboard. */
export default function AddClientModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Add client" onClose={onClose}>
      <p className="mt-5 text-sm leading-5 text-ink-soft">
        Enter your client’s details. We’ll email them a private link to photograph their rooms.
      </p>

      <form
        className="mt-5 flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          onClose()
        }}
      >
        <TextField label="Client name" placeholder="Full name" required autoFocus />
        <TextField label="Client email" type="email" placeholder="name@example.com" required />

        <div className="rounded-xl bg-primary-soft px-4 py-3.5">
          <p className="text-[13px] font-semibold leading-4 text-brand">What happens next</p>
          <p className="mt-1 text-[13px] leading-[18px]">
            Your client photographs each room, then AI drafts a checklist for them to approve.
          </p>
        </div>

        <div className="mt-1 flex gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Send link</Button>
        </div>
      </form>
    </Modal>
  )
}
