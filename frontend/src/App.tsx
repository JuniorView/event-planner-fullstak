import { Routes, Route, Navigate } from "react-router-dom";
import EventsPage from "./pages/EventsPage";
import EventDetailPage from "./pages/EventDetailPage";
import EventForm from "./components/events/EventForm";
import NavBar from "./components/layout/NavBar.tsx";
import TagsPage from "./pages/TagsPage";
import TagForm from "./components/tags/TagForm.tsx";
import ParticipantsPage from "./pages/ParticipantsPage";
import ParticipantForm from "./components/participants/ParticipantForm.tsx";
import ParticipantDetailPage from "./pages/ParticipantDetailPage";
import TagDetailPage from "./pages/TagDetailPage.tsx";
export default function App() {
    return (
        <>
            <NavBar />
            <Routes>
                {/*// replace : Redirects from "/" to "/events" and replaces the current history entry*/}
                <Route path="/" element={<Navigate to="/events" replace />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/events/new" element={<EventForm />} />
                <Route path="/events/:id" element={<EventDetailPage />} />
                <Route path="/events/edit/:id" element={<EventForm />} />

                <Route path="/tags" element={<TagsPage />} />
                <Route path="/tags/new" element={<TagForm />} />
                <Route path="/tags/edit/:id" element={<TagForm />} />
                <Route path="/tags/:id/events" element={<TagDetailPage />} />
                <Route path="/participants" element={<ParticipantsPage />} />
                <Route path="/participants/new" element={<ParticipantForm />} />
                <Route path="/participants/edit/:id" element={<ParticipantForm />} />
                <Route path="/participants/:id" element={<ParticipantDetailPage />} />
            </Routes>
        </>

    );
}
