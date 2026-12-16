import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { TextField } from '../../components/ui/TextField'

import { useInvite, UnsentLink } from './useInvite'

/** Desktop version of Add client: a pop-up over the dimmed dashboard. */
export default function AddClientModal({ onClose }: { onClose: () => void }) {
  const { submit, error, busy, unsent } = useInvite(onClose)
  return (
    <Modal title="Add client" onClose={onClose}>
      <p className="mt-5 text-sm leading-5 text-ink-soft">
        Enter your client’s details. We’ll email them a private link to photograph their rooms.
      </p>

      <form
        className="mt-5 flex flex-col gap-4"
        onSubmit={submit}
      >
        <TextField label="Client name" name="name" placeholder="Full name" required autoFocus />
        <TextField label="Client email" name="email" type="email" placeholder="name@example.com" required />

        <div className="rounded-xl bg-primary-soft px-4 py-3.5">
          <p className="text-[13px] font-semibold leading-4 text-brand">What happens next</p>
          <p className="mt-1 text-[13px] leading-[18px]">
            Your client photographs each room, then AI drafts a checklist for them to approve.
          </p>
        </div>

        {error && <p role="alert" className="text-sm text-warning">{error}</p>}
        {unsent && <UnsentLink link={unsent} />}

        <div className="mt-1 flex gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            {unsent ? 'Done' : 'Cancel'}
          </Button>
          <Button disabled={busy || !!unsent} type="submit">Send link</Button>
        </div>
      </form>
    </Modal>
  )
}
