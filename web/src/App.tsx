import { Navigate, Outlet, Route, Routes, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import HomeExperience from "@/components/HomeExperience";
import About from "@/pages/About";
import Courses from "@/pages/Courses";
import Contribute from "@/pages/Contribute";
import Login from "@/pages/Login";
import CourseDetail from "@/pages/CourseDetail";
import LessonDetail from "@/pages/LessonDetail";
import LessonEditor from "@/pages/LessonEditor";
import Social from "@/pages/Social";
import StudioCourses from "@/pages/StudioCourses";
import CreatorDashboard from "@/pages/Dashboard";
import StudioLayout from "@/components/StudioLayout";
import { dictionaries, isLanguage } from "@/i18n";
import NotFound from "@/pages/NotFound";
import Admin from "@/pages/Admin";
import AdminLayout from "@/components/AdminLayout";
import AdminUsers from "@/pages/AdminUsers";
import AdminCourses from "@/pages/AdminCourses";
import AdminLessons from "@/pages/AdminLessons";

function LanguageLayout({ withNavbar = true }: { withNavbar?: boolean }) {
  const { lang } = useParams();
  if (!isLanguage(lang)) return <Navigate to="/en" replace />;
  return (
    <>
      {withNavbar && <Navbar hasScrollAnimation text={dictionaries[lang]} />}
      <Outlet />
    </>
  );
}

function Home() {
  const { lang } = useParams();
  if (!isLanguage(lang)) return null;
  const dict = dictionaries[lang];
  return (
    <div className="h-full">
      <Hero language={lang} text={dict} />
      <HomeExperience language={lang} text={dict} />
    </div>
  );
}

function LegacyDashboardRedirect() {
  const { lang } = useParams();
  if (!isLanguage(lang)) return <Navigate to="/en" replace />;
  return <Navigate to={`/${lang}/studio`} replace />;
}

function LegacyLessonEditorRedirect() {
  const { lang } = useParams();
  if (!isLanguage(lang)) return <Navigate to="/en" replace />;
  return <Navigate to={`/${lang}/studio/editor`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en" replace />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Admin />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="lessons" element={<AdminLessons />} />
      </Route>
      <Route path="/:lang" element={<LanguageLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:courseId/:lessonId" element={<LessonDetail />} />
        <Route path="contribute" element={<Contribute />} />
      </Route>
      <Route path="/:lang" element={<LanguageLayout withNavbar={false} />}>
        <Route path="courses/:courseId" element={<CourseDetail />} />
        <Route path="login" element={<Login />} />
      </Route>
      <Route path="/:lang/studio" element={<StudioLayout />}>
        <Route index element={<CreatorDashboard />} />
        <Route path="editor" element={<LessonEditor />} />
        <Route path="social" element={<Social />} />
        <Route path="courses" element={<StudioCourses />} />
      </Route>
      <Route path="/:lang/dashboard" element={<LegacyDashboardRedirect />} />
      <Route path="/:lang/dashboard/lesson-editor" element={<LegacyLessonEditorRedirect />} />
      <Route
        path="/:lang/contribute/lesson-editor"
        element={<LegacyLessonEditorRedirect />}
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
