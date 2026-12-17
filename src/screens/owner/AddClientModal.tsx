import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { TextField } from '../../components/ui/TextField'

import { ShareLink } from '../../components/ui/ShareLink'
import { useInvite } from './useInvite'

/** Desktop version of Add client: a pop-up over the dimmed dashboard. */
export default function AddClientModal({ onClose }: { onClose: () => void }) {
  const { submit, error, busy, sent } = useInvite()
  return (
    <Modal title="Add client" onClose={onClose}>
      <p className="mt-5 text-sm leading-5 text-ink-soft">
        Enter your client’s details. They get a private link to photograph their rooms. Add an email and we’ll send it for you.
      </p>

      <form
        className="mt-5 flex flex-col gap-4"
        onSubmit={submit}
      >
        <TextField label="Client name" name="name" placeholder="Full name" required autoFocus />
        <TextField label="Client email (optional)" name="email" type="email" placeholder="name@example.com" />

        <div className="rounded-xl bg-primary-soft px-4 py-3.5">
          <p className="text-[13px] font-semibold leading-4 text-brand">What happens next</p>
          <p className="mt-1 text-[13px] leading-[18px]">
            Your client photographs each room, then AI drafts a checklist for them to approve.
          </p>
        </div>

        {error && <p role="alert" className="text-sm text-warning">{error}</p>}
        {sent && <ShareLink {...sent} />}

        <div className="mt-1 flex gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            {sent ? 'Done' : 'Cancel'}
          </Button>
          <Button disabled={busy || !!sent} type="submit">Send client link</Button>
        </div>
      </form>
    </Modal>
  )
}
