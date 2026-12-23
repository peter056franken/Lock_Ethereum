import {BrowserRouter ,Routes,Route} from "react-router"
import DashboardLayout from "./components/layout/DashboardLayout"
import User from "./pages/User"
import Admin from "./pages/Admin"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element = {<DashboardLayout/>}>
          <Route path="/" element={<User/>}/>
          <Route path="/admin" element={<Admin/>}/>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}