import { Navigate, Route, Routes } from 'react-router-dom'
import ClientDashboard from './screens/client/Dashboard'
import ExpiredLink from './screens/client/ExpiredLink'
import PhotoCapture from './screens/client/PhotoCapture'
import Processing from './screens/client/Processing'
import QuestionsChecklist from './screens/client/QuestionsChecklist'
import RequestChange from './screens/client/RequestChange'
import ReviewApprove from './screens/client/ReviewApprove'
import ReviewCleaning from './screens/client/ReviewCleaning'
import ReviewSent from './screens/client/ReviewSent'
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
      <Route path="/owner/confirm-email" element={<ConfirmEmail />} />
      <Route path="/owner/onboarding" element={<Onboarding />} />
      <Route path="/owner/dashboard" element={<OwnerDashboard />} />
      <Route path="/owner/dashboard/unconfirmed" element={<OwnerDashboard emailConfirmed={false} />} />
      <Route path="/owner/clients/new" element={<AddClient />} />
      <Route path="/owner/jobs/:clientId" element={<JobDetails />} />
      <Route path="/owner/jobs/:clientId/day" element={<JobDay />} />
      <Route path="/owner/jobs/:clientId/change-request" element={<ChangeRequest />} />
      <Route path="/owner/jobs/:clientId/dispute" element={<DisputeResponse />} />

      <Route path="/client/photos" element={<PhotoCapture />} />
      <Route path="/client/processing" element={<Processing />} />
      <Route path="/client/checklist" element={<QuestionsChecklist />} />
      <Route path="/client/approve" element={<ReviewApprove />} />
      <Route path="/client/dashboard" element={<ClientDashboard />} />
      <Route path="/client/request-change" element={<RequestChange />} />
      <Route path="/client/review" element={<ReviewCleaning />} />
      <Route path="/client/review-sent" element={<ReviewSent />} />
      <Route path="/client/expired" element={<ExpiredLink />} />

      <Route path="*" element={<Navigate to="/owner/login" replace />} />
    </Routes>
  )
}
