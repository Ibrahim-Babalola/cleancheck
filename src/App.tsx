import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import ClientDashboard from './screens/client/Dashboard'
import ExpiredLink from './screens/client/ExpiredLink'
import PhotoCapture from './screens/client/PhotoCapture'
import Processing from './screens/client/Processing'
import QuestionsChecklist from './screens/client/QuestionsChecklist'
import RequestChange from './screens/client/RequestChange'
import ReviewApprove from './screens/client/ReviewApprove'
import ReviewCleaning from './screens/client/ReviewCleaning'
import ReviewSent from './screens/client/ReviewSent'
import { MobileOnly } from './components/layout/MobileOnly'
import { RequireOwner } from './lib/session'
import { useIsDesktop } from './lib/useMediaQuery'
import ClientEntry from './screens/client/ClientEntry'
import Settings from './screens/owner/Settings'
import ForgotPassword, { ResetPassword } from './screens/owner/ForgotPassword'
import Privacy from './screens/Privacy'
import ClientPage from './screens/owner/ClientPage'
import AddClient from './screens/owner/AddClient'
import ChangeRequest from './screens/owner/ChangeRequest'
import ConfirmEmail from './screens/owner/ConfirmEmail'
import OwnerDashboard from './screens/owner/Dashboard'
import DisputeResponse from './screens/owner/DisputeResponse'
import JobDay from './screens/owner/JobDay'
import JobDetails from './screens/owner/JobDetails'
import Login from './screens/owner/Login'
import Onboarding from './screens/owner/Onboarding'
import SignUp from './screens/owner/SignUp'

/** Desktop adds clients in a pop-up on the dashboard; phones get a full page. */
function AddClientRoute() {
  return useIsDesktop() ? <Navigate to="/owner/dashboard" replace /> : <AddClient />
}

/** "amara" is the designed sample job; real clients only have an invite so far. */
function Job() {
  return useParams().clientId === 'amara' ? <JobDetails /> : <ClientPage />
}

/**
 * Owner screens live under /owner. Client screens live under /client and are
 * opened from the private link in the email (no login).
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/owner/login" replace />} />

      <Route path="/owner/login" element={<Login />} />
      <Route path="/owner/sign-up" element={<SignUp />} />
      <Route path="/owner/forgot-password" element={<ForgotPassword />} />
      <Route path="/owner/reset-password" element={<ResetPassword />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/owner/confirm-email" element={<ConfirmEmail />} />
      <Route element={<RequireOwner />}>
        <Route path="/owner/onboarding" element={<Onboarding />} />
      </Route>
      <Route element={<RequireOwner onboarded />}>
        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        <Route path="/owner/settings" element={<Settings />} />
        <Route path="/owner/clients/new" element={<AddClientRoute />} />
        <Route path="/owner/jobs/:clientId" element={<Job />} />
        <Route path="/owner/jobs/:clientId/day" element={<MobileOnly><JobDay /></MobileOnly>} />
        <Route path="/owner/jobs/:clientId/change-request" element={<ChangeRequest />} />
        <Route path="/owner/jobs/:clientId/dispute" element={<DisputeResponse />} />
      </Route>

      <Route path="/c/:token" element={<ClientEntry />} />
      <Route path="/client/photos" element={<MobileOnly><PhotoCapture /></MobileOnly>} />
      <Route path="/client/processing" element={<MobileOnly><Processing /></MobileOnly>} />
      <Route path="/client/checklist" element={<MobileOnly><QuestionsChecklist /></MobileOnly>} />
      <Route path="/client/approve" element={<MobileOnly><ReviewApprove /></MobileOnly>} />
      <Route path="/client/dashboard" element={<ClientDashboard />} />
      <Route path="/client/request-change" element={<RequestChange />} />
      <Route path="/client/review" element={<MobileOnly><ReviewCleaning /></MobileOnly>} />
      <Route path="/client/review-sent" element={<MobileOnly><ReviewSent /></MobileOnly>} />
      <Route path="/client/expired" element={<ExpiredLink />} />

      <Route path="*" element={<Navigate to="/owner/login" replace />} />
    </Routes>
  )
}
