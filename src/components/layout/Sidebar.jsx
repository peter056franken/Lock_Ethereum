import { NavLink } from "react-router"
import { User, ShieldUser } from "lucide-react";

export default function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="logo">
                <h2>Work <span>Space</span></h2>
            </div>
            <div className="menu">
                <NavLink to="/">
                    <User size={20}/>
                    <span>User</span>
                </NavLink>
                <NavLink to="/admin">
                    <ShieldUser size ={20}/>
                    <span>Admin</span>
                </NavLink>
            </div>
        </aside>
    )
}
