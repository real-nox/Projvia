import {Routes, Route, Navigate} from 'react-router-dom';
import LoginPage from "./pages/Login.tsx";
import Register from "./pages/Register.tsx";
import {ProtectedRoute} from "./routes/ProtectedRoutes.tsx";
import SetupOrganization from "./pages/SetupOrganization.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import AppLayout from "./components/layout/AppLayout.tsx";
import {ThemeProvider} from "./context/ThemeContext.tsx";
import RedirectRoute from "./routes/RedirectRoute.tsx";
import VerifyEmail from "./pages/VerifyEmail.tsx";
import OrganizationCreated from "./components/organization/OrganizationCreated.tsx";
import Project from "./pages/Project.tsx";
import {Tasks} from "./pages/Tasks.tsx";
import ProjectsPage from "./pages/ProjectsPage.tsx";
import Task from "./pages/Task.tsx";
import {Calendar} from "./pages/Calendar.tsx";
import Team from "./pages/Team.tsx";
import JoinOrganization from "./pages/JoinOrganization.tsx";

function App() {
    return (
        <ThemeProvider>
            <Routes>
                <Route path='/login' element={<LoginPage/>}/>
                <Route path='/register' element={<Register/>}/>

                <Route element={<ProtectedRoute allowNoOrg allowUnverified/>}>
                    <Route path='/verify' element={<VerifyEmail/>}/>
                </Route>

                <Route element={<ProtectedRoute allowNoOrg/>}>
                    <Route path='/new' element={<SetupOrganization/>}/>
                </Route>

                <Route element={<ProtectedRoute/>}>
                    <Route path='/created' element={<OrganizationCreated />} />
                    <Route path='/join' element={<JoinOrganization />} />
                    <Route path='/' element={<RedirectRoute/>}/>

                    <Route path='/:slug' element={<AppLayout/>}>
                        <Route index element={<Navigate to="dashboard" replace />}/>
                        <Route path='dashboard' element={<Dashboard/>}/>
                        <Route path='timeline' element={<Calendar />} />
                        <Route path='projects' element={<ProjectsPage/>}/>
                        <Route path='tasks' element={<Tasks/>}/>
                        <Route path='notifications' element={<Dashboard/>}/>
                        <Route path='team' element={<Team/>}/>
                        <Route path='organization' element={<Dashboard/>}/>
                        <Route path='organization/settings' element={<Dashboard/>}/>

                        { /* ProjectsPage */}
                        <Route path='projects/:id' element={<Project />} />
                        { /* Tasks */}
                        <Route path='projects/:projectId/tasks/:taskId' element={<Task />} />
                    </Route>
                </Route>

                <Route path='*' element={<Navigate to="/404" replace />} />
                <Route path="/404" element={<div><p>ERROR 404</p></div>}/>
            </Routes>
        </ThemeProvider>
    )
}

export default App;